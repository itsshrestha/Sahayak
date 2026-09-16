import api from './axios';

export async function getConversations() {
  const { data } = await api.get('/messages/conversations');
  return data.data;
}

export async function startConversation(providerId) {
  const { data } = await api.post('/messages/conversations', { providerId });
  return data.data;
}

export async function getMessages(conversationId) {
  const { data } = await api.get(`/messages/conversations/${conversationId}`);
  return data;
}

export async function sendMessage(conversationId, body) {
  const { data } = await api.post(`/messages/conversations/${conversationId}`, { body });
  return data.data;
}
