from rest_framework import serializers

from .models import Skill, UserSkill


class UserSkillSerializer(serializers.ModelSerializer):
    # Accept a skill NAME on write (get_or_create against the shared
    # catalog), but show the name back on read too -- the client never
    # needs to know or manage numeric Skill IDs directly.
    skill = serializers.CharField()
    skill_name = serializers.CharField(source='skill.name', read_only=True)

    class Meta:
        model = UserSkill
        fields = ['id', 'skill', 'skill_name', 'type', 'level']
        extra_kwargs = {'skill': {'write_only': True}}

    def create(self, validated_data):
        skill_name = validated_data.pop('skill')
        try:
            skill_obj = Skill.objects.get(name__iexact=skill_name)
        except Skill.DoesNotExist:
            skill_obj = Skill.objects.create(name=skill_name)
        user = self.context['request'].user
        return UserSkill.objects.create(user=user, skill=skill_obj, **validated_data)
