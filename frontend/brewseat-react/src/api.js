const API_BASE = 'http://localhost:5000/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

export const checkHealth = () => request('/health');
export const fetchItems = () => request('/items');
export const createItem = (payload) =>
  request('/items', { method: 'POST', body: JSON.stringify(payload) });
export const deleteItem = (id) =>
  request(`/items/${id}`, { method: 'DELETE' });

// Auth
export const registerUser = (payload) =>
  request('/auth/register', { method: 'POST', body: JSON.stringify(payload) });
export const loginUser = (payload) =>
  request('/auth/login', { method: 'POST', body: JSON.stringify(payload) });
export const staffLogin = (pin) =>
  request('/auth/staff-login', { method: 'POST', body: JSON.stringify({ pin }) });

// Payments & Notifications
export const createPaymentOrder = (payload) =>
  request('/payments/create-order', { method: 'POST', body: JSON.stringify(payload) });
export const verifyPayment = (payload) =>
  request('/payments/verify', { method: 'POST', body: JSON.stringify(payload) });
export const sendQrNotification = (payload) =>
  request('/notifications/send-qr', { method: 'POST', body: JSON.stringify(payload) });
