from django.urls import path

from ratings.views import RateSessionView

from .views import (
    AcceptRequestView, CancelSessionView, CompleteSessionView, CreateRequestView,
    MentorHighlightsView, MySessionsView, ReceivedRequestsView, RejectRequestView,
    SentRequestsView, SessionImageDeleteView, SessionImageListCreateView,
)

urlpatterns = [
    path('requests/', CreateRequestView.as_view(), name='create-request'),
    path('requests/sent/', SentRequestsView.as_view(), name='requests-sent'),
    path('requests/received/', ReceivedRequestsView.as_view(), name='requests-received'),
    path('requests/<int:pk>/accept/', AcceptRequestView.as_view(), name='request-accept'),
    path('requests/<int:pk>/reject/', RejectRequestView.as_view(), name='request-reject'),

    path('sessions/', MySessionsView.as_view(), name='my-sessions'),
    path('sessions/<int:pk>/complete/', CompleteSessionView.as_view(), name='session-complete'),
    path('sessions/<int:pk>/cancel/', CancelSessionView.as_view(), name='session-cancel'),
    path('sessions/<int:pk>/rate/', RateSessionView.as_view(), name='session-rate'),
    path('sessions/<int:session_id>/images/', SessionImageListCreateView.as_view(), name='session-images'),
    path('sessions/images/<int:pk>/', SessionImageDeleteView.as_view(), name='session-image-delete'),
    path('mentors/<int:user_id>/highlights/', MentorHighlightsView.as_view(), name='mentor-highlights'),
]
