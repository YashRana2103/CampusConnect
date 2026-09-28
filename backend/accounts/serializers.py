from django.conf import settings
from django.contrib.auth import password_validation
from rest_framework import serializers

from ratings.models import Rating
from skills.models import UserSkill

from .models import Report, User


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'first_name', 'last_name']

    def validate_email(self, value):
        value = value.strip().lower()
        domain = value.split('@')[-1].lower()
        allowed = [d.lower() for d in settings.ALLOWED_EMAIL_DOMAINS]
        if domain not in allowed:
            raise serializers.ValidationError(
                f"Registration is restricted to college email addresses "
                f"({', '.join('@' + d for d in allowed)})."
            )
        return value

    def create(self, validated_data):
        return User.objects.create_user(**validated_data)


class UserSkillNestedSerializer(serializers.ModelSerializer):
    skill_name = serializers.CharField(source='skill.name', read_only=True)

    class Meta:
        model = UserSkill
        fields = ['id', 'skill_name', 'type', 'level']


class MyProfileSerializer(serializers.ModelSerializer):
    """Full profile -- used for viewing/editing your OWN account. Includes
    email, which the public-facing serializer deliberately omits."""

    skills = UserSkillNestedSerializer(many=True, read_only=True)

    class Meta:
        model = User
        fields = [
            'id', 'username', 'email', 'first_name', 'last_name',
            'department', 'academic_year', 'bio', 'avatar', 'skills',
        ]
        read_only_fields = ['id', 'username', 'email']
        extra_kwargs = {'avatar': {'required': False, 'allow_null': True}}

    def to_internal_value(self, data):
        if hasattr(data, 'get') and data.get('avatar') in ('', 'null', 'undefined'):
            if hasattr(data, '_mutable'):
                data = data.copy()
            elif isinstance(data, dict):
                data = dict(data)
            data['avatar'] = None
        return super().to_internal_value(data)

    def validate_academic_year(self, value):
        if value is not None and not 1 <= value <= 4:
            raise serializers.ValidationError("Academic year must be between 1 and 4.")
        return value


class ChangePasswordSerializer(serializers.Serializer):
    current_password = serializers.CharField(write_only=True)
    new_password = serializers.CharField(write_only=True, min_length=8)

    def validate_current_password(self, value):
        if not self.context['request'].user.check_password(value):
            raise serializers.ValidationError('Your current password is incorrect.')
        return value

    def validate_new_password(self, value):
        password_validation.validate_password(value, self.context['request'].user)
        return value


class PublicProfileSerializer(serializers.ModelSerializer):
    """What any other student sees when viewing someone's profile. No
    email. Includes per-skill rating history, sourced from session/rating
    records -- so it still shows even for a skill the user has since
    removed from their active skills list."""

    skills = UserSkillNestedSerializer(many=True, read_only=True)
    ratings_by_skill = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            'id', 'username', 'first_name', 'last_name',
            'department', 'academic_year', 'bio', 'avatar',
            'skills', 'ratings_by_skill',
        ]

    def get_ratings_by_skill(self, obj):
        return list(Rating.objects.by_skill_for_mentor(obj))


class ReportSerializer(serializers.ModelSerializer):
    """A student reporting another student's profile. `status` and
    `reporter` are never client-settable -- status starts PENDING and
    only an admin (via Django's built-in admin panel, per the Step 1
    design decision) moves it forward."""

    class Meta:
        model = Report
        fields = ['id', 'reported_user', 'reason', 'status', 'created_at']
        read_only_fields = ['id', 'status', 'created_at']

    def validate_reported_user(self, value):
        request = self.context['request']
        if value == request.user:
            raise serializers.ValidationError("You can't report yourself.")
        return value

    def create(self, validated_data):
        validated_data['reporter'] = self.context['request'].user
        return Report.objects.create(**validated_data)
