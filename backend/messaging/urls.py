from django.urls import path

from .views import ConversationMessagesView, ConversationsView


urlpatterns = [
    path('messages/', ConversationsView.as_view(), name='conversations'),
    path('messages/with/<int:user_id>/', ConversationMessagesView.as_view(), name='conversation-messages'),
]
