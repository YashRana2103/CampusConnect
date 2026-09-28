from django.contrib.auth import password_validation
from rest_framework import generics, permissions, status
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import User
from .serializers import ChangePasswordSerializer, MyProfileSerializer, PublicProfileSerializer, RegisterSerializer, ReportSerializer


class RegisterView(generics.CreateAPIView):
    """POST /api/auth/register/ -- open to anyone (not authenticated yet),
    but the serializer enforces the college email domain restriction."""
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]


class MyProfileView(generics.RetrieveUpdateAPIView):
    """GET/PATCH /api/profile/me/ -- the logged-in user's own profile."""
    serializer_class = MyProfileSerializer
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = (MultiPartParser, FormParser, JSONParser)

    def get_object(self):
        return self.request.user


class PublicProfileView(generics.RetrieveAPIView):
    """GET /api/profile/<id>/ -- read-only view of any user's public
    profile, including their per-skill rating history."""
    queryset = User.objects.all()
    serializer_class = PublicProfileSerializer
    permission_classes = [permissions.IsAuthenticated]


class CreateReportView(generics.CreateAPIView):
    """POST /api/reports/ -- any authenticated user can report another
    user's profile. Review/resolution happens via Django's built-in admin
    panel, not through this API (see Step 1's design decision)."""
    serializer_class = ReportSerializer
    permission_classes = [permissions.IsAuthenticated]


class ChangePasswordView(APIView):
    """POST /api/auth/change-password/ -- authenticated user can change their password
    by providing old_password and new_password. No email required."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = ChangePasswordSerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        request.user.set_password(serializer.validated_data['new_password'])
        request.user.save(update_fields=['password'])
        return Response({'detail': 'Password changed successfully.'})
