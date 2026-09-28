from django.conf import settings
from django.db import models


class Notification(models.Model):
    class Type(models.TextChoices):
        REQUEST_RECEIVED = "REQUEST_RECEIVED", "Request Received"
        REQUEST_ACCEPTED = "REQUEST_ACCEPTED", "Request Accepted"
        REQUEST_REJECTED = "REQUEST_REJECTED", "Request Rejected"
        SESSION_RESCHEDULED = "SESSION_RESCHEDULED", "Session Rescheduled"
        SESSION_CANCELLED = "SESSION_CANCELLED", "Session Cancelled"
        SESSION_COMPLETED = "SESSION_COMPLETED", "Session Completed"
        MESSAGE_RECEIVED = "MESSAGE_RECEIVED", "Message Received"

    user = models.ForeignKey(settings.AUTH_USER_MODEL, related_name="notifications", on_delete=models.CASCADE)
    type = models.CharField(max_length=30, choices=Type.choices)
    message = models.CharField(max_length=255)
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.type} for {self.user}"
