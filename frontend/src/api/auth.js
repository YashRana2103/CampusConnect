import { apiRequest, clearTokens, setTokens } from './client';

export function register({ username, email, password, first_name, last_name }) {
  return apiRequest('/auth/register/', {
    method: 'POST',
    auth: false,
    body: { username, email, password, first_name, last_name },
  });
}

export async function login({ username, password }) {
  const data = await apiRequest('/auth/login/', {
    method: 'POST',
    auth: false,
    body: { username, password },
  });
  setTokens({ access: data.access, refresh: data.refresh });
  return data;
}

export function logout() {
  clearTokens();
}

export function changePassword({ current_password, new_password }) {
  return apiRequest('/auth/change-password/', {
    method: 'POST',
    body: { current_password, new_password },
  });
}

export function requestPasswordReset(email) {
  return apiRequest('/auth/password-reset/', { method: 'POST', auth: false, body: { email } });
}

export function confirmPasswordReset({ uid, token, new_password }) {
  return apiRequest('/auth/password-reset/confirm/', {
    method: 'POST', auth: false, body: { uid, token, new_password },
  });
}
