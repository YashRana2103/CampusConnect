from django.db import models

from learning.models import Session


class RatingManager(models.Manager):
    def by_skill_for_mentor(self, mentor):
        """
        Aggregated rating summary for a mentor, grouped by skill: average
        stars and count per skill, best-rated first.

        Sourced from Rating -> Session -> LearningRequest -> Skill (the
        global skill catalog), NOT from the mentor's current UserSkill
        list -- so a skill the mentor has since removed from their
        profile still shows up here with its historical ratings intact.

        Returns skill name + average_rating + rating_count. The ordering
        (best-rated first) is intentional: the frontend can slice this to
        "show top 3-5, expand for the rest" instead of rendering every
        skill at once.
        """
        return (
            self.get_queryset()
            .filter(session__request__mentor=mentor)
            .values("session__request__skill__name")
            .annotate(average_rating=models.Avg("stars"), rating_count=models.Count("id"))
            .order_by("-average_rating")
        )


class Rating(models.Model):
    """Left by the learner after a completed session. One rating per
    session -- the learner rates the mentor, not the reverse, matching
    the report's example (Rahul rates Yash)."""

    session = models.OneToOneField(Session, related_name="rating", on_delete=models.CASCADE)
    stars = models.PositiveSmallIntegerField()  # 1-5
    comment = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    objects = RatingManager()

    def __str__(self):
        return f"{self.stars} stars for {self.session}"
