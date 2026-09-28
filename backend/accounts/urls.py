from django.urls import path

from .views import (
    ChangePasswordView, CreateReportView, MyProfileView, PublicProfileView, RegisterView,
)

urlpatterns = [
    path('auth/register/', RegisterView.as_view(), name='register'),
    path('auth/change-password/', ChangePasswordView.as_view(), name='change-password'),
    path('profile/me/', MyProfileView.as_view(), name='my-profile'),
    path('profile/<int:pk>/', PublicProfileView.as_view(), name='public-profile'),
    path('reports/', CreateReportView.as_view(), name='create-report'),
]
