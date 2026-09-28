from rest_framework import serializers

from .models import Message


class MessageSerializer(serializers.ModelSerializer):
    sender_id = serializers.IntegerField(source='sender.id', read_only=True)
    sender_username = serializers.CharField(source='sender.username', read_only=True)
    sender_avatar = serializers.SerializerMethodField()
    recipient_id = serializers.IntegerField(source='recipient.id', read_only=True)
    recipient_username = serializers.CharField(source='recipient.username', read_only=True)
    recipient_avatar = serializers.SerializerMethodField()

    def get_sender_avatar(self, obj):
        return obj.sender.avatar.url if obj.sender.avatar else None

    def get_recipient_avatar(self, obj):
        return obj.recipient.avatar.url if obj.recipient.avatar else None

    class Meta:
        model = Message
        fields = [
            'id', 'sender_id', 'sender_username', 'sender_avatar',
            'recipient_id', 'recipient_username', 'recipient_avatar',
            'body', 'is_read', 'created_at',
        ]
        read_only_fields = [
            'id', 'sender_id', 'sender_username', 'sender_avatar',
            'recipient_id', 'recipient_username', 'recipient_avatar',
            'is_read', 'created_at',
        ]


class CreateMessageSerializer(serializers.Serializer):
    body = serializers.CharField(max_length=2000, trim_whitespace=True)

    def validate_body(self, value):
        if not value:
            raise serializers.ValidationError('A message cannot be empty.')
        return value
