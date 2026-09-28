import { apiRequest } from './client';

export function sendRequest({ mentor, skill, message, preferred_duration_minutes, preferred_date, preferred_location }) {
  return apiRequest('/requests/', {
    method: 'POST',
    body: { mentor, skill, message, preferred_duration_minutes, preferred_date, preferred_location: preferred_location || '' },
  });
}

export function getSentRequests() {
  return apiRequest('/requests/sent/');
}

export function getReceivedRequests() {
  return apiRequest('/requests/received/');
}

export function acceptRequest(id, { scheduled_date, scheduled_time, mode, location_or_link }) {
  return apiRequest(`/requests/${id}/accept/`, {
    method: 'POST',
    body: { scheduled_date, scheduled_time, mode, location_or_link: location_or_link || '' },
  });
}

export function rejectRequest(id) {
  return apiRequest(`/requests/${id}/reject/`, { method: 'POST' });
}
