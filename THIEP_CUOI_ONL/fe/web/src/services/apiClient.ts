export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message: string;
  timestamp: string;
}

export interface ApiErrorPayload {
  success: false;
  data: null;
  message: string;
  timestamp: string;
  code?: string;
}

class ApiError extends Error {
  public status: number;
  public details?: unknown;

  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

export { ApiError };

const TOKEN_KEY = 'tc_auth_token';

export function getStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null): void {
  try {
    const previous = localStorage.getItem(TOKEN_KEY);
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
    if (previous !== token && typeof window !== 'undefined') window.dispatchEvent(new Event('lovea-auth-change'));
  } catch {
    // Ignore storage errors in restricted contexts
  }
}

export async function requestApi<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getStoredToken();
  const headers = new Headers(options.headers || {});

  if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const url = endpoint.startsWith('http') ? endpoint : endpoint;

  const response = await fetch(url, {
    ...options,
    headers,
  });

  const contentType = response.headers.get('content-type') || '';
  const isJson = contentType.includes('application/json');

  if (!response.ok) {
    let errorMessage = `Yêu cầu thất bại với mã lỗi HTTP ${response.status}`;
    let details: ApiErrorPayload | undefined;
    if (isJson) {
      try {
        const errorData = (await response.json()) as ApiErrorPayload;
        details = errorData;
        if (errorData.message) {
          errorMessage = errorData.message;
        }
      } catch {
        // Fallback to generic message
      }
    }
    throw new ApiError(errorMessage, response.status, details);
  }

  if (!isJson) {
    return {} as T;
  }

  const body = (await response.json()) as ApiResponse<T>;
  return body.data;
}

