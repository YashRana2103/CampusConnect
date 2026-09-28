from django.urls import path

from .views import MarkAllNotificationsReadView, MarkNotificationReadView, MyNotificationsView

urlpatterns = [
    path('notifications/', MyNotificationsView.as_view(), name='my-notifications'),
    path('notifications/read-all/', MarkAllNotificationsReadView.as_view(), name='notifications-read-all'),
    path('notifications/<int:pk>/read/', MarkNotificationReadView.as_view(), name='notification-read'),
]
