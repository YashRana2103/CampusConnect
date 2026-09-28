import { apiRequest } from './client';

export function reportUser({ reported_user, reason }) {
  return apiRequest('/reports/', { method: 'POST', body: { reported_user, reason } });
}
