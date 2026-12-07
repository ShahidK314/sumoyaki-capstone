import apiClient from './apiClient';

export async function loginAdmin({ email, password }) {
  const response = await apiClient.post('/auth/login', {
    email: String(email || '').trim(),
    password: String(password || ''),
  });
  return response?.data?.data?.admin || null;
}

export async function getCurrentAdmin() {
  const response = await apiClient.get('/auth/me');
  return response?.data?.data?.admin || null;
}

export async function logoutAdmin() {
  const response = await apiClient.post('/auth/logout');
  return response?.data || null;
}
