from rest_framework import serializers

from .models import Message


class MessageSerializer(serializers.ModelSerializer):
    sender_id = serializers.IntegerField(source='sender.id', read_only=True)
    sender_username = serializers.CharField(source='sender.username', read_only=True)
    recipient_id = serializers.IntegerField(source='recipient.id', read_only=True)
    recipient_username = serializers.CharField(source='recipient.username', read_only=True)

    class Meta:
        model = Message
        fields = [
            'id', 'sender_id', 'sender_username', 'recipient_id', 'recipient_username',
            'body', 'is_read', 'created_at',
        ]
        read_only_fields = ['id', 'sender_id', 'sender_username', 'recipient_id', 'recipient_username', 'is_read', 'created_at']


class CreateMessageSerializer(serializers.Serializer):
    body = serializers.CharField(max_length=2000, trim_whitespace=True)

    def validate_body(self, value):
        if not value:
            raise serializers.ValidationError('A message cannot be empty.')
        return value
