import { apiRequest } from './client';

export function getMySkills() {
  return apiRequest('/skills/mine/');
}

export function addSkill({ skill, type, level }) {
  return apiRequest('/skills/mine/', { method: 'POST', body: { skill, type, level: level || '' } });
}

export function deleteSkill(id) {
  return apiRequest(`/skills/mine/${id}/`, { method: 'DELETE' });
}
