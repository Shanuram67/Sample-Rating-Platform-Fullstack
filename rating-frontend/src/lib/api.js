// src/lib/api.js
import { auth } from './auth';

const BASE = import.meta.env.VITE_API_BASE || 'http://localhost:5000';

async function request(path, opts = {}) {
  const headers = { ...(opts.headers || {}) };
  const token = auth.getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;

  let body = opts.body;
  if (body && !(body instanceof FormData) && typeof body === 'object') {
    body = JSON.stringify(body);
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(BASE + path, {
    method: opts.method || 'GET',
    headers,
    body,
  });

  const text = await res.text();
  let data;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }

  // ONLY clear token on 401 (invalid/expired token).
  // Do NOT clear on 403 (forbidden) — user is authenticated but lacks permission.
  if (res.status === 401) {
    auth.clear();
    // return status so caller can route to login or show message
    return { ok: false, status: res.status, data };
  }

  return { ok: res.ok, status: res.status, data };
}

export default {
  get: (p) => request(p, { method: 'GET' }),
  post: (p, body) => request(p, { method: 'POST', body }),
  put: (p, body) => request(p, { method: 'PUT', body }),
  delete: (p) => request(p, { method: 'DELETE' }),
};
