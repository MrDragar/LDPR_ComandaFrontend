import { getPlatformAuthData } from '../utils/authData';

const BASE_URL = 'https://сервер.командалдпр.рф';
let accessToken: string | null = null;

export function setAccessToken(token: string | null) {
  accessToken = token;
}

export async function authenticate() {
  const { platform, data } = getPlatformAuthData();
  const res = await fetch(`${BASE_URL}/auth/${platform}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!res.ok) throw new Error('Auth failed');
  const json = await res.json();
  setAccessToken(json.access_token);
  return json.access_token;
}

export async function apiCall<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  if (!accessToken) {
    await authenticate();
  }
  
  const headers = new Headers(options.headers);
  if (accessToken) {
    // Sometimes API requires "Bearer " prefix, sometimes just the token.
    // Given the swagger definition (type string), let's try with Bearer first.
    // If it fails, standard APIs usually expect Bearer.
    headers.set('Authorization', `Bearer ${accessToken}`);
  }

  let res = await fetch(`${BASE_URL}${endpoint}`, { ...options, headers });
  
  if (res.status === 401 || res.status === 403) {
    // Try to re-authenticate
    await authenticate();
    headers.set('Authorization', `Bearer ${accessToken}`);
    res = await fetch(`${BASE_URL}${endpoint}`, { ...options, headers });
  }

  if (!res.ok) {
    throw new Error(`API error: ${res.status}`);
  }
  
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}
