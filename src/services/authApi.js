let accessToken = null;

export function setAccessToken(token) {
  accessToken = token;
}

export function getAccessToken() {
  return accessToken;
}

export function clearAccessToken() {
  accessToken = null;
}

const BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api/v1';
const AUTH_BASE = BASE + '/employee';
const USERS_BASE = BASE + '/users';

function getAuthHeaders() {
  const headers = { 'Content-Type': 'application/json' };
  if (accessToken) headers['Authorization'] = 'Bearer ' + accessToken;
  return headers;
}

async function request(url, options = {}) {
  const { _retried, ...fetchOptions } = options;
  const config = { headers: getAuthHeaders(), ...fetchOptions };
  const res = await fetch(url, config);
  const json = await res.json();
  if (res.status === 401 && json?.message !== 'Invalid MPIN' && !_retried) {
    try {
      const refreshed = await refreshAccessTokenApi();
      if (refreshed?.data?.accessToken) {
        setAccessToken(refreshed.data.accessToken);
        return request(url, { ...fetchOptions, _retried: true });
      }
    } catch {}
  }
  if (!res.ok) {
    const err = new Error(json.message || 'Request failed');
    err.status = res.status;
    err.data = json;
    throw err;
  }
  return json;
}

export async function loginApi(email, password) {
  const res = await fetch(AUTH_BASE + '/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
    credentials: 'include',
  });
  const json = await res.json();
  if (!res.ok) {
    const err = new Error(json.message || 'Login failed');
    err.status = res.status;
    err.data = json;
    throw err;
  }
  return json;
}

export async function registerApi(data) {
  const res = await fetch(AUTH_BASE + '/signup', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  const json = await res.json();
  if (!res.ok) {
    const err = new Error(json.message || 'Registration failed');
    err.status = res.status;
    err.data = json;
    throw err;
  }
  return json;
}

export async function logoutApi() {
  const res = await fetch(AUTH_BASE + '/logout', {
    method: 'POST',
    headers: getAuthHeaders(),
    credentials: 'include',
  });
  const json = await res.json();
  if (!res.ok) {
    const err = new Error(json.message || 'Logout failed');
    err.status = res.status;
    err.data = json;
    throw err;
  }
  return json;
}

// Refresh tokens are single-use (rotated on every refresh, and reuse revokes ALL sessions).
// Concurrent callers (StrictMode double effects, several 401s at once) must share ONE request,
// otherwise the second call presents the already-rotated token and the user is logged out.
let refreshInFlight = null;

async function doRefresh() {
  const res = await fetch(`${AUTH_BASE}/refresh-token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
  });
  const json = await res.json();
  if (!res.ok) {
    const err = new Error(json.message || 'Token refresh failed');
    err.status = res.status;
    err.data = json;
    throw err;
  }
  return json;
}

export function refreshAccessTokenApi(signal) {
  if (!refreshInFlight) {
    refreshInFlight = doRefresh().finally(() => { refreshInFlight = null; });
  }
  if (!signal) return refreshInFlight;
  // A caller's timeout/abort only stops that caller waiting; the shared request keeps going.
  return new Promise((resolve, reject) => {
    if (signal.aborted) return reject(new DOMException('Aborted', 'AbortError'));
    signal.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')), { once: true });
    refreshInFlight.then(resolve, reject);
  });
}

export async function forgotPasswordApi(email) {
  return request(AUTH_BASE + '/forgot-password', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });
}

export async function resetPasswordApi(token, email, newPassword) {
  return request(AUTH_BASE + '/reset-password', {
    method: 'POST',
    body: JSON.stringify({ token, email, newPassword }),
  });
}

export async function verifyEmailApi(token, email) {
  return request(AUTH_BASE + '/verify-email', {
    method: 'POST',
    body: JSON.stringify({ token, email }),
  });
}

export async function changePasswordApi(currentPassword, newPassword) {
  return request(AUTH_BASE + '/change-password', {
    method: 'POST',
    body: JSON.stringify({ currentPassword, newPassword }),
  });
}

// ---------------------------------------------------------------------------
// MPIN API
// ---------------------------------------------------------------------------
export async function createMpinApi(mpin) {
  return request(AUTH_BASE + '/mpin/create', {
    method: 'POST',
    body: JSON.stringify({ mpin }),
  });
}

export async function verifyMpinApi(mpin) {
  return request(AUTH_BASE + '/mpin/verify', {
    method: 'POST',
    body: JSON.stringify({ mpin }),
  });
}

export async function checkMpinStatusApi() {
  return request(AUTH_BASE + '/mpin/status');
}
