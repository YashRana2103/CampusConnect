from django.conf import settings
from django.db import models

from skills.models import Skill


class LearningRequest(models.Model):
    class Status(models.TextChoices):
        PENDING = "PENDING", "Pending"
        ACCEPTED = "ACCEPTED", "Accepted"
        REJECTED = "REJECTED", "Rejected"

    learner = models.ForeignKey(settings.AUTH_USER_MODEL, related_name="requests_sent", on_delete=models.CASCADE)
    mentor = models.ForeignKey(settings.AUTH_USER_MODEL, related_name="requests_received", on_delete=models.CASCADE)
    skill = models.ForeignKey(Skill, on_delete=models.PROTECT)
    message = models.TextField()
    preferred_duration_minutes = models.PositiveIntegerField()
    preferred_date = models.DateField()
    preferred_location = models.CharField(max_length=255, blank=True)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.learner} -> {self.mentor} ({self.skill})"


class Session(models.Model):
    """Created once a LearningRequest is accepted. Stores when/how the
    session will happen -- never the content of the session itself."""

    class Mode(models.TextChoices):
        IN_PERSON = "IN_PERSON", "In Person"
        GOOGLE_MEET = "GOOGLE_MEET", "Google Meet"
        DISCORD = "DISCORD", "Discord"
        OTHER = "OTHER", "Other"

    class Status(models.TextChoices):
        UPCOMING = "UPCOMING", "Upcoming"
        COMPLETED = "COMPLETED", "Completed"
        CANCELLED = "CANCELLED", "Cancelled"

    request = models.OneToOneField(LearningRequest, related_name="session", on_delete=models.CASCADE)
    scheduled_date = models.DateField()
    scheduled_time = models.TimeField()
    mode = models.CharField(max_length=20, choices=Mode.choices)
    location_or_link = models.CharField(max_length=255, blank=True)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.UPCOMING)

    def __str__(self):
        return f"Session: {self.request} on {self.scheduled_date}"


class SessionImage(models.Model):
    """Photos/proof-of-work uploaded by either mentor or learner for a session.
    Shown on the session card and on the mentor's public profile highlights showcase."""
    session = models.ForeignKey(Session, related_name="images", on_delete=models.CASCADE)
    uploaded_by = models.ForeignKey(settings.AUTH_USER_MODEL, related_name="session_images", on_delete=models.CASCADE)
    image = models.ImageField(upload_to="session_photos/")
    caption = models.CharField(max_length=255, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Image by {self.uploaded_by} for Session #{self.session_id}"
