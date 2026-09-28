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
