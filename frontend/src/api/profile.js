import { apiRequest } from './client';

export function getMyProfile() {
  return apiRequest('/profile/me/');
}

export function updateMyProfile(fields) {
  return apiRequest('/profile/me/', { method: 'PATCH', body: fields });
}

export function getPublicProfile(id) {
  return apiRequest(`/profile/${id}/`);
}
