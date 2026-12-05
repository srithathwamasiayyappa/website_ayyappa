const DEFAULT_API_BASE_URL =
  (typeof import.meta !== 'undefined' &&
    import.meta.env &&
    (import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL)) ||
  'https://backendapis.saranamayyappa.in/api/v1';

const ACCESS_KEY = 'ayyappa_access_token';
const REFRESH_KEY = 'ayyappa_refresh_token';

let refreshInFlight = null;

export function saveWebsiteSession(res) {
  if (typeof window === 'undefined' || !res) return;
  if (res.accessToken) localStorage.setItem(ACCESS_KEY, res.accessToken);
  if (res.refreshToken) localStorage.setItem(REFRESH_KEY, res.refreshToken);
}

export function clearWebsiteSession() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(ACCESS_KEY);
  localStorage.removeItem(REFRESH_KEY);
}

async function refreshWebsiteTokenSingleFlight(baseUrl) {
  if (typeof window === 'undefined') return null;
  if (refreshInFlight) return refreshInFlight;

  refreshInFlight = (async () => {
    try {
      const refreshToken = localStorage.getItem(REFRESH_KEY);
      if (!refreshToken) {
        clearWebsiteSession();
        return null;
      }
      const res = await fetch(`${baseUrl}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken }),
      });
      if (!res.ok) {
        clearWebsiteSession();
        return null;
      }
      const data = await res.json();
      if (!data?.accessToken) {
        clearWebsiteSession();
        return null;
      }
      saveWebsiteSession(data);
      return data.accessToken;
    } catch {
      return null;
    } finally {
      refreshInFlight = null;
    }
  })();

  return refreshInFlight;
}

export async function websiteAuthorizedFetch(url, options = {}) {
  const token = typeof window !== 'undefined' ? localStorage.getItem(ACCESS_KEY) : null;
  const headers = new Headers(options.headers || {});
  headers.delete('x-user-id');
  headers.delete('X-User-Id');
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  let res = await fetch(url, { ...options, headers });
  if (res.status === 401) {
    const idx = String(url).indexOf('/api/v1/');
    const baseUrl = idx >= 0 ? String(url).slice(0, idx + 7) : DEFAULT_API_BASE_URL;
    const newToken = await refreshWebsiteTokenSingleFlight(baseUrl);
    if (newToken) {
      headers.set('Authorization', `Bearer ${newToken}`);
      res = await fetch(url, { ...options, headers });
    }
  }
  return res;
}
