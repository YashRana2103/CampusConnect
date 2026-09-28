import { apiRequest } from './client';

export function getMySessions() {
  return apiRequest('/sessions/');
}

export function completeSession(id) {
  return apiRequest(`/sessions/${id}/complete/`, { method: 'POST' });
}

export function cancelSession(id) {
  return apiRequest(`/sessions/${id}/cancel/`, { method: 'POST' });
}

export function rateSession(id, { stars, comment }) {
  return apiRequest(`/sessions/${id}/rate/`, { method: 'POST', body: { stars, comment: comment || '' } });
}

export function uploadSessionImage(sessionId, formData) {
  return apiRequest(`/sessions/${sessionId}/images/`, {
    method: 'POST',
    body: formData,
    isFormData: true,
  });
}

export function deleteSessionImage(imageId) {
  return apiRequest(`/sessions/images/${imageId}/`, {
    method: 'DELETE',
  });
}

export function getMentorHighlights(mentorId) {
  return apiRequest(`/mentors/${mentorId}/highlights/`);
}
