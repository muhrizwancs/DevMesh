import type { ApiEnvelope, AuthResponse, HealthCheckResult } from '@/src/types';
import { getStoredSession, getStoredSettings, saveSession } from '@/src/lib/storage';

export class ApiClientError extends Error {
  public readonly status: number;
  public readonly errors: string[];

  constructor(message: string, status = 0, errors: string[] = []) {
    super(message);
    this.name = 'ApiClientError';
    this.status = status;
    this.errors = errors;
  }
}

function normalizeBaseUrl(raw: string): string {
  return raw.trim().replace(/\/+$/, '');
}

export function getApiBaseUrl(): string {
  return normalizeBaseUrl(getStoredSettings().apiBaseUrl);
}

let refreshPromise: Promise<string | null> | null = null;

async function attemptTokenRefresh(baseUrl: string): Promise<string | null> {
  const session = getStoredSession();
  if (!session?.refreshToken) return null;

  try {
    const res = await fetch(`${baseUrl}/api/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: session.refreshToken }),
    });
    if (!res.ok) {
      saveSession(null);
      return null;
    }
    const payload = (await res.json()) as ApiEnvelope<AuthResponse>;
    if (payload.success && payload.data?.accessToken) {
      saveSession(payload.data);
      return payload.data.accessToken;
    }
    saveSession(null);
    return null;
  } catch {
    return null;
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit & { skipAuth?: boolean; baseUrlOverride?: string } = {}
): Promise<T> {
  const baseUrl = options.baseUrlOverride
    ? normalizeBaseUrl(options.baseUrlOverride)
    : getApiBaseUrl();

  if (!baseUrl) {
    throw new ApiClientError(
      'No ASP.NET Core backend URL is configured. Open Settings to enter your DevMesh.API URL.',
      0
    );
  }

  const session = getStoredSession();
  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (!options.skipAuth && session?.accessToken) {
    headers.set('Authorization', `Bearer ${session.accessToken}`);
  }

  let response: Response;
  try {
    response = await fetch(`${baseUrl}${path}`, {
      ...options,
      headers,
    });
  } catch {
    throw new ApiClientError(
      `Unable to reach DevMesh.API at ${baseUrl}. Confirm the C# server is running and CORS allows this origin.`,
      0
    );
  }

  if (response.status === 401 && !options.skipAuth && session?.refreshToken) {
    if (!refreshPromise) {
      refreshPromise = attemptTokenRefresh(baseUrl).finally(() => {
        refreshPromise = null;
      });
    }
    const newAccessToken = await refreshPromise;
    if (newAccessToken) {
      headers.set('Authorization', `Bearer ${newAccessToken}`);
      response = await fetch(`${baseUrl}${path}`, { ...options, headers });
    }
  }

  let parsed: unknown = null;
  const contentType = response.headers.get('content-type') ?? '';
  if (contentType.includes('application/json')) {
    parsed = await response.json();
  }

  if (!response.ok) {
    const env = parsed as Partial<ApiEnvelope<unknown>> | null;
    const message =
      env?.message ||
      (env?.errors && env.errors.length > 0 ? env.errors[0] : null) ||
      `Request failed with status ${response.status}.`;
    throw new ApiClientError(message, response.status, env?.errors ?? []);
  }

  const env = parsed as ApiEnvelope<T> | null;
  if (env && typeof env === 'object' && 'data' in env && 'success' in env) {
    return env.data;
  }
  return parsed as T;
}

export async function checkBackendHealth(baseUrl: string): Promise<HealthCheckResult> {
  const clean = normalizeBaseUrl(baseUrl);
  if (!clean) {
    return { reachable: false, status: 'Missing URL', error: 'Enter a valid http:// or https:// URL.' };
  }
  const started = performance.now();
  try {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 5000);
    const res = await fetch(`${clean}/api/health`, {
      method: 'GET',
      signal: controller.signal,
    });
    window.clearTimeout(timer);
    const latencyMs = Math.round(performance.now() - started);
    if (!res.ok) {
      return {
        reachable: false,
        status: `HTTP ${res.status}`,
        latencyMs,
        error: `Endpoint returned status ${res.status}.`,
      };
    }
    const json = (await res.json()) as Partial<{
      status: string;
      service: string;
      version: string;
      data: { status?: string; service?: string; version?: string };
    }>;
    const data = json.data ?? json;
    return {
      reachable: true,
      status: data.status ?? 'Healthy',
      service: data.service ?? 'DevMesh.API',
      version: data.version ?? '.NET 10',
      latencyMs,
    };
  } catch (err) {
    const message =
      err instanceof DOMException && err.name === 'AbortError'
        ? 'Connection timed out after 5 seconds.'
        : 'Could not reach /api/health. Ensure DevMesh.API is running and CORS is enabled.';
    return { reachable: false, status: 'Unreachable', error: message };
  }
}
