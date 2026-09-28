from rest_framework import status
from rest_framework.test import APITestCase

from accounts.models import User


class MessagingTests(APITestCase):
    def setUp(self):
        self.alice = User.objects.create_user(username='alice', email='alice@iite.indusuni.ac.in', password='password123')
        self.bob = User.objects.create_user(username='bob', email='bob@iite.indusuni.ac.in', password='password123')

    def test_message_is_persisted_and_visible_to_both_people(self):
        self.client.force_authenticate(self.alice)
        sent = self.client.post(f'/api/messages/with/{self.bob.id}/', {'body': 'Can we discuss React?'}, format='json')
        self.assertEqual(sent.status_code, status.HTTP_201_CREATED)

        self.client.force_authenticate(self.bob)
        conversations = self.client.get('/api/messages/')
        self.assertEqual(conversations.status_code, status.HTTP_200_OK)
        self.assertEqual(conversations.data[0]['username'], 'alice')
        self.assertEqual(conversations.data[0]['unread_count'], 1)
        messages = self.client.get(f'/api/messages/with/{self.alice.id}/')
        self.assertEqual(messages.status_code, status.HTTP_200_OK)
        self.assertEqual(messages.data[0]['body'], 'Can we discuss React?')
