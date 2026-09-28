from django.db.models import Q
from rest_framework import permissions, status
from rest_framework.exceptions import NotFound, ValidationError
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.models import User
from notifications.models import Notification
from notifications.utils import notify

from .models import Message
from .serializers import CreateMessageSerializer, MessageSerializer


def _other_user_or_404(pk, request):
    try:
        user = User.objects.get(pk=pk)
    except User.DoesNotExist:
        raise NotFound('Student not found.')
    if user == request.user:
        raise ValidationError("You can't start a conversation with yourself.")
    return user


class ConversationsView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        messages = Message.objects.filter(
            Q(sender=request.user) | Q(recipient=request.user)
        ).select_related('sender', 'recipient').order_by('-created_at')

        conversations = {}
        for message in messages:
            other = message.recipient if message.sender_id == request.user.id else message.sender
            if other.id not in conversations:
                conversations[other.id] = {
                    'user_id': other.id,
                    'username': other.username,
                    'first_name': other.first_name,
                    'last_name': other.last_name,
                    'avatar': other.avatar.url if other.avatar else None,
                    'last_message': message.body,
                    'last_message_at': message.created_at,
                    'unread_count': 0,
                }
            if message.recipient_id == request.user.id and not message.is_read:
                conversations[other.id]['unread_count'] += 1
        return Response(list(conversations.values()))


class ConversationMessagesView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, user_id):
        other = _other_user_or_404(user_id, request)
        messages = Message.objects.filter(
            Q(sender=request.user, recipient=other) | Q(sender=other, recipient=request.user)
        ).select_related('sender', 'recipient')
        Message.objects.filter(sender=other, recipient=request.user, is_read=False).update(is_read=True)
        return Response(MessageSerializer(messages, many=True).data)

    def post(self, request, user_id):
        other = _other_user_or_404(user_id, request)
        serializer = CreateMessageSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        message = Message.objects.create(sender=request.user, recipient=other, body=serializer.validated_data['body'])
        notify(other, Notification.Type.MESSAGE_RECEIVED, f'{request.user.username} sent you a message.')
        return Response(MessageSerializer(message).data, status=status.HTTP_201_CREATED)
