from rest_framework import permissions, status
from rest_framework.exceptions import NotFound, PermissionDenied, ValidationError
from rest_framework.response import Response
from rest_framework.views import APIView

from learning.models import Session

from .models import Rating
from .serializers import RatingSerializer


class RateSessionView(APIView):
    """
    POST /api/sessions/<id>/rate/ -- learner-only. Session must be
    COMPLETED. One rating per session (also enforced at the DB level via
    Rating.session being OneToOne, but checked here first for a clean
    error message instead of a raw integrity error).
    """
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        try:
            session = Session.objects.get(pk=pk)
        except Session.DoesNotExist:
            raise NotFound("Session not found.")

        if request.user != session.request.learner:
            raise PermissionDenied("Only the learner can rate a session.")
        if session.status != Session.Status.COMPLETED:
            raise ValidationError("You can only rate a completed session.")
        if hasattr(session, 'rating'):
            raise ValidationError("This session has already been rated.")

        serializer = RatingSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        rating = Rating.objects.create(session=session, **serializer.validated_data)
        return Response(RatingSerializer(rating).data, status=status.HTTP_201_CREATED)
