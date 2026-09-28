import { apiRequest } from './client';

export function discoverMentors({ skill = '', department = '', academicYear = '', level = '' } = {}) {
  const params = new URLSearchParams();
  if (skill) params.set('skill', skill);
  if (department) params.set('department', department);
  if (academicYear) params.set('academic_year', academicYear);
  if (level) params.set('level', level);
  const qs = params.toString();
  return apiRequest(`/discover/${qs ? `?${qs}` : ''}`);
}
