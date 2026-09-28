import { apiRequest } from './client';

export function getConversations() {
  return apiRequest('/messages/');
}

export function getConversation(userId) {
  return apiRequest(`/messages/with/${userId}/`);
}

export function sendMessage(userId, body) {
  return apiRequest(`/messages/with/${userId}/`, { method: 'POST', body: { body } });
}
