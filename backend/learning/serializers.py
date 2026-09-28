from datetime import datetime

from django.utils import timezone
from rest_framework import serializers

from skills.models import Skill, UserSkill

from .models import LearningRequest, Session


class LearningRequestSerializer(serializers.ModelSerializer):
    """Read serializer -- listing sent/received requests."""
    learner_username = serializers.CharField(source='learner.username', read_only=True)
    mentor_username = serializers.CharField(source='mentor.username', read_only=True)
    skill_name = serializers.CharField(source='skill.name', read_only=True)

    class Meta:
        model = LearningRequest
        fields = [
            'id', 'learner', 'learner_username', 'mentor', 'mentor_username',
            'skill', 'skill_name', 'message', 'preferred_duration_minutes',
            'preferred_date', 'preferred_location', 'status', 'created_at',
        ]
        read_only_fields = ['id', 'learner', 'mentor', 'status', 'created_at']


class CreateLearningRequestSerializer(serializers.ModelSerializer):
    """
    Write serializer for creating a request. `skill` is a NAME (string),
    matching the convention already used in skills/serializers.py -- the
    client never has to know or manage numeric Skill IDs.
    """
    skill = serializers.CharField()

    class Meta:
        model = LearningRequest
        fields = ['mentor', 'skill', 'message', 'preferred_duration_minutes', 'preferred_date', 'preferred_location']
        extra_kwargs = {'preferred_location': {'required': False, 'allow_blank': True}}

    def validate_preferred_date(self, value):
        if value < timezone.now().date():
            raise serializers.ValidationError("Preferred date can't be in the past.")
        return value

    def validate(self, attrs):
        learner = self.context['request'].user
        mentor = attrs.get('mentor')

        if mentor == learner:
            raise serializers.ValidationError("You can't send a learning request to yourself.")

        skill_name = attrs.get('skill')
        try:
            skill_obj = Skill.objects.get(name__iexact=skill_name)
        except Skill.DoesNotExist:
            raise serializers.ValidationError(
                {"skill": f"No skill named '{skill_name}' exists yet."}
            )

        teaches_it = UserSkill.objects.filter(
            user=mentor, skill=skill_obj, type=UserSkill.SkillType.CAN_TEACH
        ).exists()
        if not teaches_it:
            raise serializers.ValidationError(
                {"skill": f"This mentor hasn't listed '{skill_obj.name}' as something they teach."}
            )

        attrs['skill'] = skill_obj
        return attrs

    def create(self, validated_data):
        validated_data['learner'] = self.context['request'].user
        return LearningRequest.objects.create(**validated_data)


class AcceptRequestSerializer(serializers.Serializer):
    """Used only by the accept action -- accepting and scheduling happen
    together, so this doubles as the Session creation payload."""
    scheduled_date = serializers.DateField()
    scheduled_time = serializers.TimeField()
    mode = serializers.ChoiceField(choices=Session.Mode.choices)
    location_or_link = serializers.CharField(required=False, allow_blank=True, max_length=255)

    def validate_scheduled_date(self, value):
        if value < timezone.now().date():
            raise serializers.ValidationError("Scheduled date can't be in the past.")
        return value

    def validate(self, attrs):
        scheduled_at = timezone.make_aware(datetime.combine(attrs['scheduled_date'], attrs['scheduled_time']))
        if scheduled_at <= timezone.now():
            raise serializers.ValidationError({'scheduled_time': 'Choose a time in the future.'})
        return attrs


class SessionSerializer(serializers.ModelSerializer):
    learner_username = serializers.CharField(source='request.learner.username', read_only=True)
    mentor_username = serializers.CharField(source='request.mentor.username', read_only=True)
    learner_id = serializers.IntegerField(source='request.learner_id', read_only=True)
    mentor_id = serializers.IntegerField(source='request.mentor_id', read_only=True)
    skill_name = serializers.CharField(source='request.skill.name', read_only=True)
    request_message = serializers.CharField(source='request.message', read_only=True)
    preferred_duration_minutes = serializers.IntegerField(source='request.preferred_duration_minutes', read_only=True)
    preferred_date = serializers.DateField(source='request.preferred_date', read_only=True)
    preferred_location = serializers.CharField(source='request.preferred_location', read_only=True)
    rating = serializers.SerializerMethodField()

    def get_rating(self, obj):
        if not hasattr(obj, 'rating'):
            return None
        return {'stars': obj.rating.stars, 'comment': obj.rating.comment, 'created_at': obj.rating.created_at}

    class Meta:
        model = Session
        fields = [
            'id', 'request', 'learner_id', 'mentor_id', 'learner_username', 'mentor_username', 'skill_name',
            'scheduled_date', 'scheduled_time', 'mode', 'location_or_link', 'status',
            'request_message', 'preferred_duration_minutes', 'preferred_date', 'preferred_location', 'rating',
        ]
        read_only_fields = ['id', 'request']
