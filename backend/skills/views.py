from django.core.exceptions import ValidationError as DjangoValidationError
from rest_framework import permissions, viewsets
from rest_framework.exceptions import ValidationError as DRFValidationError
from rest_framework.generics import ListAPIView

from .models import Skill, UserSkill
from .serializers import UserSkillSerializer


class UserSkillViewSet(viewsets.ModelViewSet):
    """
    /api/skills/mine/       GET (list), POST (add)
    /api/skills/mine/<id>/  DELETE (remove)

    Scoped to the logged-in user's own skills only -- you can't view or
    edit anyone else's list through this endpoint (that's what the public
    profile endpoint in `accounts` is for, read-only).
    """
    serializer_class = UserSkillSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return UserSkill.objects.filter(user=self.request.user)

    def perform_destroy(self, instance):
        # UserSkill.delete() raises Django's ValidationError if there's an
        # upcoming session for this skill -- translate that into a proper
        # DRF 400 response instead of letting it surface as a 500.
        try:
            instance.delete()
        except DjangoValidationError as e:
            raise DRFValidationError(e.message_dict if hasattr(e, 'message_dict') else e.messages)


class DiscoverMentorsView(ListAPIView):
    """
    GET /api/discover/?skill=<name>&department=<dept>&academic_year=<n>&level=<level>

    Returns users who list `skill` (partial, case-insensitive match) as
    something they CAN_TEACH -- optionally narrowed by department,
    academic year, and skill level. Excludes the requester's own profile.

    Reuses PublicProfileSerializer from Step 2 so a search result looks
    exactly like viewing that profile directly -- same shape, same
    per-skill rating history included.
    """
    permission_classes = [permissions.IsAuthenticated]

    def get_serializer_class(self):
        from accounts.serializers import PublicProfileSerializer
        return PublicProfileSerializer

    def get_queryset(self):
        from accounts.models import User

        params = self.request.query_params
        skill_query = params.get('skill', '').strip()
        department = params.get('department')
        academic_year = params.get('academic_year')
        level = params.get('level')

        user_skills = UserSkill.objects.filter(type=UserSkill.SkillType.CAN_TEACH)
        if skill_query:
            user_skills = user_skills.filter(skill__name__icontains=skill_query)
        if level:
            user_skills = user_skills.filter(level=level)

        user_ids = user_skills.values_list('user_id', flat=True).distinct()
        users = User.objects.filter(id__in=user_ids).exclude(id=self.request.user.id)

        if department:
            users = users.filter(department__iexact=department)
        if academic_year:
            users = users.filter(academic_year=academic_year)

        return users
