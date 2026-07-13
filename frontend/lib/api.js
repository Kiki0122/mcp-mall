// Small fetch wrapper for the MCP Mall backend API.
// Keeps every page/component from repeating base-URL + error-handling logic.

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.error || `Request to ${path} failed with status ${res.status}`);
  }
  return data;
}

export const api = {
  // Public reads
  getTenants: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/tenants${qs ? `?${qs}` : ''}`);
  },
  getTenant: (slug) => request(`/tenants/${slug}`),
  getCategories: () => request('/categories'),
  getEvents: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/events${qs ? `?${qs}` : ''}`);
  },
  getEvent: (slug) => request(`/events/${slug}`),
  getPromotions: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request(`/promotions${qs ? `?${qs}` : ''}`);
  },
  submitContact: (payload) => request('/contact', { method: 'POST', body: JSON.stringify(payload) }),

  // Admin (token-protected)
  login: (payload) => request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  createTenant: (payload, token) => request('/tenants', { method: 'POST', body: JSON.stringify(payload), headers: { Authorization: `Bearer ${token}` } }),
  updateTenant: (id, payload, token) => request(`/tenants/${id}`, { method: 'PUT', body: JSON.stringify(payload), headers: { Authorization: `Bearer ${token}` } }),
  deleteTenant: (id, token) => request(`/tenants/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } }),
  createEvent: (payload, token) => request('/events', { method: 'POST', body: JSON.stringify(payload), headers: { Authorization: `Bearer ${token}` } }),
  updateEvent: (id, payload, token) => request(`/events/${id}`, { method: 'PUT', body: JSON.stringify(payload), headers: { Authorization: `Bearer ${token}` } }),
  deleteEvent: (id, token) => request(`/events/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } }),
};

export default API_URL;
