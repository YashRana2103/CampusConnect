from datetime import date, time, timedelta

from django.core.files.uploadedfile import SimpleUploadedFile
from django.utils import timezone

from rest_framework import status
from rest_framework.test import APITestCase

from accounts.models import User
from skills.models import Skill, UserSkill


class LearningFlowTests(APITestCase):
    def setUp(self):
        self.mentor = User.objects.create_user(username='mentor', email='mentor@iite.indusuni.ac.in', password='password123')
        self.learner = User.objects.create_user(username='learner', email='learner@iite.indusuni.ac.in', password='password123')
        self.skill = Skill.objects.create(name='React')
        self.user_skill = UserSkill.objects.create(user=self.mentor, skill=self.skill, type=UserSkill.SkillType.CAN_TEACH, level=UserSkill.Level.INTERMEDIATE)
        self.future_date = date.today() + timedelta(days=2)

    def create_request(self):
        self.client.force_authenticate(self.learner)
        response = self.client.post('/api/requests/', {
            'mentor': self.mentor.id,
            'skill': 'React',
            'message': 'I need help with hooks.',
            'preferred_duration_minutes': 60,
            'preferred_date': self.future_date.isoformat(),
            'preferred_location': 'Library',
        }, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        return response.data

    def test_request_is_visible_to_sender_and_recipient_and_locks_skill(self):
        request_data = self.create_request()
        self.assertEqual(self.client.get('/api/requests/sent/').data[0]['id'], request_data['id'])

        self.client.force_authenticate(self.mentor)
        received = self.client.get('/api/requests/received/')
        self.assertEqual(received.status_code, status.HTTP_200_OK)
        self.assertEqual(received.data[0]['preferred_location'], 'Library')
        self.assertEqual(self.client.delete(f'/api/skills/mine/{self.user_skill.id}/').status_code, status.HTTP_400_BAD_REQUEST)

    def test_scheduling_and_completion_keep_details_and_release_skill(self):
        request_data = self.create_request()
        self.client.force_authenticate(self.mentor)
        accepted = self.client.post(f"/api/requests/{request_data['id']}/accept/", {
            'scheduled_date': self.future_date.isoformat(),
            'scheduled_time': time(15, 30).isoformat(),
            'mode': 'IN_PERSON',
            'location_or_link': 'Room 204',
        }, format='json')
        self.assertEqual(accepted.status_code, status.HTTP_201_CREATED)
        self.assertEqual(accepted.data['request_message'], 'I need help with hooks.')
        self.assertEqual(accepted.data['preferred_location'], 'Library')
        self.assertEqual(self.client.delete(f'/api/skills/mine/{self.user_skill.id}/').status_code, status.HTTP_400_BAD_REQUEST)

        completed = self.client.post(f"/api/sessions/{accepted.data['id']}/complete/")
        self.assertEqual(completed.status_code, status.HTTP_200_OK)
        self.assertEqual(self.client.delete(f'/api/skills/mine/{self.user_skill.id}/').status_code, status.HTTP_204_NO_CONTENT)

    def test_scheduling_rejects_a_time_that_has_already_passed_today(self):
        request_data = self.create_request()
        self.client.force_authenticate(self.mentor)
        now = timezone.localtime()
        response = self.client.post(f"/api/requests/{request_data['id']}/accept/", {
            'scheduled_date': date.today().isoformat(),
            'scheduled_time': time(0, 0).isoformat() if now.time() > time(0, 0) else time(0, 0).isoformat(),
            'mode': 'IN_PERSON',
        }, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('scheduled_time', response.data)

    def test_session_image_upload_and_mentor_highlights(self):
        request_data = self.create_request()
        self.client.force_authenticate(self.mentor)
        accepted = self.client.post(f"/api/requests/{request_data['id']}/accept/", {
            'scheduled_date': self.future_date.isoformat(),
            'scheduled_time': time(16, 0).isoformat(),
            'mode': 'IN_PERSON',
            'location_or_link': 'Lab 3',
        }, format='json')
        session_id = accepted.data['id']

        # 1x1 gif binary dummy image
        small_gif = (
            b'\x47\x49\x46\x38\x39\x61\x01\x00\x01\x00\x00\x00\x00\x21\xf9\x04'
            b'\x01\x00\x00\x00\x00\x2c\x00\x00\x00\x00\x01\x00\x01\x00\x00\x02'
            b'\x02\x44\x01\x00\x3b'
        )
        photo = SimpleUploadedFile('session.gif', small_gif, content_type='image/gif')

        # Learner uploads a photo
        self.client.force_authenticate(self.learner)
        upload_resp = self.client.post(
            f"/api/sessions/{session_id}/images/",
            {'image': photo, 'caption': 'Great coding session!'},
            format='multipart'
        )
        self.assertEqual(upload_resp.status_code, status.HTTP_201_CREATED)
        self.assertEqual(upload_resp.data['caption'], 'Great coding session!')
        image_id = upload_resp.data['id']

        # Complete session
        self.client.post(f"/api/sessions/{session_id}/complete/")

        # Public mentor highlights showcase
        highlights_resp = self.client.get(f"/api/mentors/{self.mentor.id}/highlights/")
        self.assertEqual(highlights_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(len(highlights_resp.data), 1)
        self.assertEqual(highlights_resp.data[0]['caption'], 'Great coding session!')

        # Image delete by uploader
        del_resp = self.client.delete(f"/api/sessions/images/{image_id}/")
        self.assertEqual(del_resp.status_code, status.HTTP_204_NO_CONTENT)
