from django.db.models import Q
from rest_framework import generics, permissions, status
from rest_framework.exceptions import NotFound, PermissionDenied, ValidationError
from rest_framework.parsers import FormParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView

from notifications.models import Notification
from notifications.utils import notify

from .models import LearningRequest, Session, SessionImage
from .serializers import (
    AcceptRequestSerializer, CreateLearningRequestSerializer,
    CreateSessionImageSerializer, HighlightImageSerializer,
    LearningRequestSerializer, SessionImageSerializer, SessionSerializer,
)


class SentRequestsView(generics.ListAPIView):
    """GET /api/requests/sent/ -- requests I've sent as a learner."""
    serializer_class = LearningRequestSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return LearningRequest.objects.filter(learner=self.request.user).order_by('-created_at')


class ReceivedRequestsView(generics.ListAPIView):
    """GET /api/requests/received/ -- requests I've received as a mentor."""
    serializer_class = LearningRequestSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return LearningRequest.objects.filter(mentor=self.request.user).order_by('-created_at')


class CreateRequestView(generics.CreateAPIView):
    """POST /api/requests/ -- send a new learning request."""
    serializer_class = CreateLearningRequestSerializer
    permission_classes = [permissions.IsAuthenticated]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        instance = serializer.save()
        notify(
            instance.mentor, Notification.Type.REQUEST_RECEIVED,
            f"{instance.learner.username} sent you a request to teach {instance.skill.name}."
        )
        # Respond with the read serializer so this looks like what
        # GET /api/requests/sent/ returns -- one consistent shape.
        return Response(LearningRequestSerializer(instance).data, status=status.HTTP_201_CREATED)


def _get_request_or_404(pk):
    try:
        return LearningRequest.objects.get(pk=pk)
    except LearningRequest.DoesNotExist:
        raise NotFound("Learning request not found.")


class AcceptRequestView(APIView):
    """POST /api/requests/<id>/accept/ -- mentor-only. Accepting and
    scheduling happen together: this both flips the request to ACCEPTED
    and creates the Session, in one action."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        req = _get_request_or_404(pk)
        if req.mentor != request.user:
            raise PermissionDenied("Only the mentor this request was sent to can accept it.")
        if req.status != LearningRequest.Status.PENDING:
            raise ValidationError(f"This request is already {req.status.lower()} -- can't accept it again.")

        serializer = AcceptRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        req.status = LearningRequest.Status.ACCEPTED
        req.save()

        session = Session.objects.create(
            request=req, status=Session.Status.UPCOMING, **serializer.validated_data
        )
        notify(
            req.learner, Notification.Type.REQUEST_ACCEPTED,
            f"{req.mentor.username} accepted your request for {req.skill.name} -- "
            f"scheduled for {session.scheduled_date}."
        )
        return Response(SessionSerializer(session).data, status=status.HTTP_201_CREATED)


class RejectRequestView(APIView):
    """POST /api/requests/<id>/reject/ -- mentor-only."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        req = _get_request_or_404(pk)
        if req.mentor != request.user:
            raise PermissionDenied("Only the mentor this request was sent to can reject it.")
        if req.status != LearningRequest.Status.PENDING:
            raise ValidationError(f"This request is already {req.status.lower()} -- can't reject it again.")

        req.status = LearningRequest.Status.REJECTED
        req.save()
        notify(
            req.learner, Notification.Type.REQUEST_REJECTED,
            f"{req.mentor.username} declined your request for {req.skill.name}."
        )
        return Response(LearningRequestSerializer(req).data)


class MySessionsView(generics.ListAPIView):
    """GET /api/sessions/ -- sessions where I'm either the learner or mentor."""
    serializer_class = SessionSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        return Session.objects.filter(
            Q(request__learner=user) | Q(request__mentor=user)
        ).select_related('request__learner', 'request__mentor', 'request__skill', 'rating').order_by('scheduled_date', 'scheduled_time')


class _SessionActionView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get_session_checked(self, pk, request):
        try:
            session = Session.objects.get(pk=pk)
        except Session.DoesNotExist:
            raise NotFound("Session not found.")
        if request.user not in (session.request.learner, session.request.mentor):
            raise PermissionDenied("You're not part of this session.")
        return session


class CompleteSessionView(_SessionActionView):
    """POST /api/sessions/<id>/complete/ -- either party can mark it done.
    This is what unlocks the learner being able to leave a rating, and
    (via Step 1's guard) lets the mentor remove the skill from their
    profile again if they want to."""
    def post(self, request, pk):
        session = self.get_session_checked(pk, request)
        if session.status != Session.Status.UPCOMING:
            raise ValidationError(f"Session is already {session.status.lower()}.")
        session.status = Session.Status.COMPLETED
        session.save()
        notify(
            session.request.learner, Notification.Type.SESSION_COMPLETED,
            f"Your session on {session.request.skill.name} is marked complete -- leave a rating for {session.request.mentor.username}."
        )
        return Response(SessionSerializer(session).data)


class CancelSessionView(_SessionActionView):
    """POST /api/sessions/<id>/cancel/ -- either party can cancel an
    upcoming session. Also releases Step 1's skill-deletion guard."""
    def post(self, request, pk):
        session = self.get_session_checked(pk, request)
        if session.status != Session.Status.UPCOMING:
            raise ValidationError(f"Session is already {session.status.lower()}.")
        session.status = Session.Status.CANCELLED
        session.save()
        other_party = (
            session.request.mentor if request.user == session.request.learner else session.request.learner
        )
        notify(
            other_party, Notification.Type.SESSION_CANCELLED,
            f"{request.user.username} cancelled the {session.request.skill.name} session scheduled for {session.scheduled_date}."
        )
        return Response(SessionSerializer(session).data)


class SessionImageListCreateView(APIView):
    """
    GET /api/sessions/<session_id>/images/ -- list photos for a session (learner or mentor).
    POST /api/sessions/<session_id>/images/ -- upload photo with optional caption.
    """
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = (MultiPartParser, FormParser)

    def get_session(self, session_id, user):
        try:
            session = Session.objects.select_related('request__learner', 'request__mentor').get(pk=session_id)
        except Session.DoesNotExist:
            raise NotFound("Session not found.")
        if user not in (session.request.learner, session.request.mentor):
            raise PermissionDenied("You are not a participant in this session.")
        return session

    def get(self, request, session_id):
        session = self.get_session(session_id, request.user)
        images = session.images.all()
        return Response(SessionImageSerializer(images, many=True, context={'request': request}).data)

    def post(self, request, session_id):
        session = self.get_session(session_id, request.user)
        serializer = CreateSessionImageSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        img = SessionImage.objects.create(
            session=session,
            uploaded_by=request.user,
            **serializer.validated_data
        )
        other_party = (
            session.request.mentor if request.user == session.request.learner else session.request.learner
        )
        notify(
            other_party, Notification.Type.SESSION_COMPLETED,
            f"{request.user.username} uploaded a session photo for {session.request.skill.name}."
        )
        return Response(SessionImageSerializer(img, context={'request': request}).data, status=status.HTTP_201_CREATED)


class SessionImageDeleteView(APIView):
    """
    DELETE /api/sessions/images/<pk>/ -- delete an uploaded session photo.
    Allowed for the uploader or the session mentor.
    """
    permission_classes = [permissions.IsAuthenticated]

    def delete(self, request, pk):
        try:
            image = SessionImage.objects.select_related('session__request__mentor').get(pk=pk)
        except SessionImage.DoesNotExist:
            raise NotFound("Session image not found.")
        if request.user.id not in (image.uploaded_by_id, image.session.request.mentor_id):
            raise PermissionDenied("You do not have permission to delete this photo.")
        image.delete()
        return Response({'detail': 'Photo deleted successfully.'}, status=status.HTTP_204_NO_CONTENT)


class MentorHighlightsView(APIView):
    """
    GET /api/mentors/<user_id>/highlights/ -- public session photo gallery for mentor profile.
    Returns proof-of-work photos from sessions taught by this mentor.
    """
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, user_id):
        images = SessionImage.objects.filter(
            session__request__mentor_id=user_id,
            session__status=Session.Status.COMPLETED
        ).select_related('session__request__skill', 'session__request__mentor', 'session__request__learner').order_by('-created_at')
        return Response(HighlightImageSerializer(images, many=True).data)
