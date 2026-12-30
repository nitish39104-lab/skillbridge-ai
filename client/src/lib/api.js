function normalizeApiUrl(rawUrl) {
  const trimmed = rawUrl.trim().replace(/\/+$/, '');
  return trimmed.endsWith('/api') ? trimmed : `${trimmed}/api`;
}

export function getApiUrl() {
  const configured = import.meta.env.VITE_API_URL;
  if (configured && configured.trim()) {
    return normalizeApiUrl(configured);
  }

  // Local development uses Vite's proxy (/api -> http://localhost:5000)
  // or direct localhost backend if running without proxy.
  if (typeof window !== 'undefined') {
    const { hostname } = window.location;
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
      return '/api';
    }
    if (hostname.endsWith('.netlify.app')) {
      return '/.netlify/functions/api';
    }
  }

  // Production deployments should set VITE_API_URL or configure an /api proxy.
  return '/api';
}

export const API_URL = getApiUrl();

export async function safeParseJSON(response) {
  const text = await response.text();
  if (!text) {
    return {};
  }

  try {
    return JSON.parse(text);
  } catch {
    if (!response.ok) {
      throw new Error(
        `Server returned status ${response.status}. Please ensure the backend API is deployed and reachable (set VITE_API_URL or configure your /api proxy).`
      );
    }
    throw new Error(
      'Backend API returned HTML instead of JSON. Set VITE_API_URL or configure your /api proxy to point to your deployed server.'
    );
  }
}

export async function apiFetch(path, options = {}) {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const response = await fetch(`${API_URL}${normalizedPath}`, options);
  const data = await safeParseJSON(response);
  return { response, data };
}
