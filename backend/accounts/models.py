from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    """
    Custom user model. Django's built-in `is_staff` flag is used for the
    Administrator role -- admins moderate through Django's built-in admin
    site, so no separate admin UI needs to be built for v1.
    """
    email = models.EmailField('email address', unique=True)
    department = models.CharField(max_length=100, blank=True)
    academic_year = models.PositiveSmallIntegerField(null=True, blank=True)
    bio = models.TextField(blank=True)
    avatar = models.ImageField(upload_to="avatars/", null=True, blank=True)

    class Meta:
        verbose_name = 'user'
        verbose_name_plural = 'users'
        constraints = [
            models.CheckConstraint(
                condition=models.Q(academic_year__isnull=True) | models.Q(academic_year__range=(1, 4)),
                name="academic_year_between_1_and_4",
            )
        ]

    def __str__(self):
        return self.get_full_name() or self.username


class Report(models.Model):
    """A student reporting another student's profile, for admin review."""

    class Status(models.TextChoices):
        PENDING = "PENDING", "Pending"
        REVIEWED = "REVIEWED", "Reviewed"
        DISMISSED = "DISMISSED", "Dismissed"

    reporter = models.ForeignKey(User, related_name="reports_made", on_delete=models.CASCADE)
    reported_user = models.ForeignKey(User, related_name="reports_received", on_delete=models.CASCADE)
    reason = models.TextField()
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.PENDING)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Report on {self.reported_user} by {self.reporter}"
