import { requestApi, setStoredToken, getStoredToken } from './apiClient';

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  phoneNumber?: string;
  role: 'USER' | 'ADMIN';
  planTier: string;
}

export interface AuthResponse {
  token: string;
  user: UserProfile;
}

export const authService = {
  async register(
    email: string,
    password: string,
    fullName: string,
    phone?: string
  ): Promise<AuthResponse> {
    const data = await requestApi<AuthResponse>('/api/v1/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, fullName, phone }),
    });
    setStoredToken(data.token);
    return data;
  },

  async login(email: string, password: string): Promise<AuthResponse> {
    const data = await requestApi<AuthResponse>('/api/v1/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    setStoredToken(data.token);
    return data;
  },

  async getCurrentUser(): Promise<UserProfile | null> {
    if (!getStoredToken()) {
      return null;
    }
    try {
      return await requestApi<UserProfile>('/api/v1/auth/me', {
        method: 'GET',
      });
    } catch {
      setStoredToken(null);
      return null;
    }
  },

  logout(): void {
    setStoredToken(null);
  },

  isAuthenticated(): boolean {
    return Boolean(getStoredToken());
  },
};

