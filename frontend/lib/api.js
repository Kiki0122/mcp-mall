// Small fetch wrapper for the MCP Mall backend API.
// Keeps every page/component from repeating base-URL + error-handling logic.

const CONFIGURED_API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
const IS_LOCAL_API = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(CONFIGURED_API_URL);

// In the browser, route local backend calls through Next.js rewrites (`/api` & `/uploads`)
// so accessing the frontend via ngrok or a smartphone works over a single origin with no CORS/mixed-content issues.
const API_URL = typeof window !== 'undefined' && IS_LOCAL_API ? '/api' : CONFIGURED_API_URL;
const MEDIA_ORIGIN = IS_LOCAL_API ? '' : CONFIGURED_API_URL.replace(/\/api\/?$/, '');

export function getMediaUrl(path) {
  if (!path) return null;

  // Keep fully-qualified URLs untouched (useful if images later move to a CDN).
  if (/^https?:\/\//i.test(path)) return path;

  // The upload API normally returns `/uploads/file.jpg`, but normalizing here
  // also makes `uploads/file.jpg` work and avoids accidental double slashes.
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${MEDIA_ORIGIN}${normalizedPath}`;
}

export function getImageUrls(value) {
  if (Array.isArray(value)) return value.filter((url) => typeof url === 'string' && url);
  if (typeof value !== 'string' || !value) return [];

  try {
    const parsed = JSON.parse(value);
    if (Array.isArray(parsed)) return parsed.filter((url) => typeof url === 'string' && url);
  } catch {
    // Older records store one URL directly instead of a JSON array.
  }

  return [value];
}

/** Builds a clean query string while omitting null, undefined, and empty values. */
function buildQueryString(params = {}) {
  const entries = Object.entries(params).filter(
    ([, value]) => value !== undefined && value !== null && value !== ''
  );
  const qs = new URLSearchParams(entries).toString();
  return qs ? `?${qs}` : '';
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

/** Uploads an image file via multipart/form-data and returns `{ url }`. */
async function uploadImage(file, token) {
  const body = new FormData();
  body.append('image', file);

  const res = await fetch(`${API_URL}/upload`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Upload failed with status ${res.status}`);
  }
  return data;
}

export const api = {
  // Public reads
  getTenants: (params = {}) => request(`/tenants${buildQueryString(params)}`),
  getTenant: (slug) => request(`/tenants/${slug}`),
  getCategories: () => request('/categories'),
  getEvents: (params = {}) => request(`/events${buildQueryString(params)}`),
  getEvent: (slug) => request(`/events/${slug}`),
  getPromotions: (params = {}) => request(`/promotions${buildQueryString(params)}`),
  getPromotion: (id) => request(`/promotions/${id}`),
  submitContact: (payload) => request('/contact', { method: 'POST', body: JSON.stringify(payload) }),

  // Admin (token-protected)
  login: (payload) => request('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  uploadImage,
  createTenant: (payload, token) =>
    request('/tenants', { method: 'POST', body: JSON.stringify(payload), headers: { Authorization: `Bearer ${token}` } }),
  updateTenant: (id, payload, token) =>
    request(`/tenants/${id}`, { method: 'PUT', body: JSON.stringify(payload), headers: { Authorization: `Bearer ${token}` } }),
  deleteTenant: (id, token) =>
    request(`/tenants/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } }),
  createEvent: (payload, token) =>
    request('/events', { method: 'POST', body: JSON.stringify(payload), headers: { Authorization: `Bearer ${token}` } }),
  updateEvent: (id, payload, token) =>
    request(`/events/${id}`, { method: 'PUT', body: JSON.stringify(payload), headers: { Authorization: `Bearer ${token}` } }),
  deleteEvent: (id, token) =>
    request(`/events/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } }),
  createPromotion: (payload, token) =>
    request('/promotions', { method: 'POST', body: JSON.stringify(payload), headers: { Authorization: `Bearer ${token}` } }),
  deletePromotion: (id, token) =>
    request(`/promotions/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } }),
};

export default API_URL;
