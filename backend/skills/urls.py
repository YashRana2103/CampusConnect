from django.urls import path

from .views import DiscoverMentorsView

urlpatterns = [
    path('discover/', DiscoverMentorsView.as_view(), name='discover-mentors'),
]
