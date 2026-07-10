import { getPlatformAuthData } from '../utils/authData';

const BASE_URL = 'https://сервер.командалдпр.рф';

let accessToken: string | null = null;

export function setAccessToken(token: string | null) {
  accessToken = token;
}

export class AuthError extends Error {
  status: number;
  platform: string | null;
  detail: any;
  
  constructor(message: string, status: number, platform: string | null, detail?: any) {
    super(message);
    this.status = status;
    this.platform = platform;
    this.detail = detail;
  }
}

export async function authenticate() {
  const { platform, data } = getPlatformAuthData();
  
  if (!platform) {
    throw new AuthError('No platform detected', 0, null);
  }

  const res = await fetch(`${BASE_URL}/auth/${platform}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  
  if (!res.ok) {
    const errorJson = await res.json().catch(() => ({}));
    const message = errorJson?.detail?.message || 'Auth failed';
    throw new AuthError(message, res.status, platform, errorJson?.detail);
  }
  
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
