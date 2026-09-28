import { apiRequest } from './client';

export function getMyProfile() {
  return apiRequest('/profile/me/');
}

export function updateMyProfile(fields) {
  const isFormData = typeof FormData !== 'undefined' && fields instanceof FormData;
  return apiRequest('/profile/me/', {
    method: 'PATCH',
    body: fields,
    isFormData,
  });
}

export function getPublicProfile(id) {
  return apiRequest(`/profile/${id}/`);
}
