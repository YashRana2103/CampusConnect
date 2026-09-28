from django.conf import settings
from django.core.exceptions import ValidationError
from django.db import models
from django.db.models import Q


class Skill(models.Model):
    """
    A shared, canonical list of skills -- prevents duplicate/inconsistent
    entries like 'React' vs 'ReactJS' vs 'react.js'. Any user can add a
    new skill on the fly (get_or_create in the API layer); this is left
    open rather than admin-gated since locking it down would slow
    adoption for no real benefit at this scale.
    """
    name = models.CharField(max_length=100, unique=True)

    def __str__(self):
        return self.name


class UserSkill(models.Model):
    """A skill on a user's profile, as either something they can teach
    or something they want to learn."""

    class SkillType(models.TextChoices):
        CAN_TEACH = "CAN_TEACH", "Can Teach"
        WANT_TO_LEARN = "WANT_TO_LEARN", "Want to Learn"

    class Level(models.TextChoices):
        BEGINNER = "BEGINNER", "Beginner"
        INTERMEDIATE = "INTERMEDIATE", "Intermediate"
        ADVANCED = "ADVANCED", "Advanced"

    user = models.ForeignKey(settings.AUTH_USER_MODEL, related_name="skills", on_delete=models.CASCADE)
    skill = models.ForeignKey(Skill, related_name="user_links", on_delete=models.CASCADE)
    type = models.CharField(max_length=20, choices=SkillType.choices)
    level = models.CharField(max_length=20, choices=Level.choices, blank=True)  # meaningful for CAN_TEACH only

    class Meta:
        unique_together = ("user", "skill", "type")

    def __str__(self):
        return f"{self.user} - {self.skill} ({self.type})"

    def has_active_commitment(self):
        """
        True if this skill is still needed by someone. A mentor may not
        remove it while an incoming request is pending, or while an accepted
        session is upcoming. Rejected requests and completed/cancelled
        sessions no longer block removal.
        """
        if self.type != self.SkillType.CAN_TEACH:
            return False
        from learning.models import LearningRequest, Session
        return LearningRequest.objects.filter(mentor=self.user, skill=self.skill).filter(
            Q(status=LearningRequest.Status.PENDING)
            | Q(status=LearningRequest.Status.ACCEPTED, session__status=Session.Status.UPCOMING)
        ).exists()

    def delete(self, *args, **kwargs):
        # Enforced here (not just in the API layer) so the rule holds no
        # matter what triggers the delete -- API call, admin panel, shell.
        if self.has_active_commitment():
            raise ValidationError(
                "Can't remove this skill while there is a pending request or "
                "an upcoming session for it. Decline the request or finish the session first."
            )
        super().delete(*args, **kwargs)
