from django.test import override_settings
from rest_framework import status
from rest_framework.test import APITestCase

from .models import User


class AccountSecurityTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username='student', email='student@iite.indusuni.ac.in', password='password123'
        )

    def test_registration_rejects_duplicate_email(self):
        response = self.client.post('/api/auth/register/', {
            'username': 'another-student',
            'email': 'student@iite.indusuni.ac.in',
            'password': 'another-password123',
        }, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('email', response.data)

    def test_change_password_requires_current_password(self):
        self.client.force_authenticate(self.user)
        rejected = self.client.post('/api/auth/change-password/', {
            'current_password': 'wrong-password', 'new_password': 'new-password123',
        }, format='json')
        self.assertEqual(rejected.status_code, status.HTTP_400_BAD_REQUEST)

        accepted = self.client.post('/api/auth/change-password/', {
            'current_password': 'password123', 'new_password': 'new-password123',
        }, format='json')
        self.assertEqual(accepted.status_code, status.HTTP_200_OK)
        self.user.refresh_from_db()
        self.assertTrue(self.user.check_password('new-password123'))

    @override_settings(DEBUG=True, EMAIL_BACKEND='django.core.mail.backends.locmem.EmailBackend')
    def test_local_password_reset_returns_a_one_time_development_link(self):
        response = self.client.post('/api/auth/password-reset/', {'email': self.user.email}, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('/reset-password/', response.data['development_reset_url'])
