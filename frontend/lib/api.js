// Small fetch wrapper for the MCP Mall backend API.
// Keeps every page/component from repeating base-URL + error-handling logic.

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

// Uploaded images are stored as relative paths like "/uploads/xxx.jpg" and are
// served by the BACKEND, not the frontend. Without this, <img src="/uploads/..."/>
// resolves against the Next.js origin (e.g. localhost:3000) and 404s.
const MEDIA_ORIGIN = API_URL.replace(/\/api\/?$/, '');

export function getMediaUrl(path) {
  if (!path) return null;

  // Keep fully-qualified URLs untouched (useful if images later move to a CDN).
  if (/^https?:\/\//i.test(path)) return path;

  // The upload API normally returns `/uploads/file.jpg`, but normalizing here
  // also makes `uploads/file.jpg` work and avoids accidental double slashes.
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${MEDIA_ORIGIN}${normalizedPath}`;
}

async function request(path, options = {}) {
  // Pull `headers` out separately so it isn't clobbered by the `...rest` spread below.
  const { headers: customHeaders, ...rest } = options;
  const res = await fetch(`${API_URL}${path}`, {
    ...rest,
    headers: { 'Content-Type': 'application/json', ...customHeaders },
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
