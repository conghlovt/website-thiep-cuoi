import { ApiError, requestApi, setStoredToken, getStoredToken } from './apiClient';

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  avatarUrl?: string | null;
  googleLinked?: boolean;
  phoneNumber?: string;
  role: 'USER' | 'ADMIN';
  planTier: string;
}

export interface AuthResponse {
  token: string;
  user: UserProfile;
}

export type OAuthProviderId = 'google';
export interface OAuthProvider {
  id: OAuthProviderId;
  enabled: boolean;
  authorizationUrl?: string | null;
}

// React StrictMode may attach two callback effects. Both must consume the
// same one-use server handoff, rather than racing two exchange requests.
let oauthExchange: Promise<AuthResponse> | null = null;

export const authService = {
  async getOAuthProviders(signal?: AbortSignal): Promise<OAuthProvider[]> {
    const providers = await requestApi<OAuthProvider[]>('/api/v1/auth/oauth/providers', { signal });
    if (!Array.isArray(providers)) throw new Error('Provider status unavailable');
    return providers.filter(provider => provider.id === 'google').map(provider => ({
      id: provider.id,
      enabled: provider.enabled === true && provider.authorizationUrl === `/oauth2/authorization/${provider.id}`,
      authorizationUrl: provider.authorizationUrl,
    }));
  },

  exchangeOAuth(): Promise<AuthResponse> {
    if (!oauthExchange) {
      oauthExchange = requestApi<AuthResponse>('/api/v1/auth/oauth/exchange', {
        method: 'POST', credentials: 'include', body: '{}',
      }).then(data => {
        if (!data?.token || !data.user) throw new Error('Chưa nhận được xác nhận đăng nhập. Vui lòng thử lại.');
        setStoredToken(data.token);
        return data;
      }).finally(() => { oauthExchange = null; });
    }
    return oauthExchange;
  },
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
    } catch (error) {
      if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
        setStoredToken(null);
        return null;
      }
      throw error;
    }
  },

  logout(): void {
    setStoredToken(null);
  },

  isAuthenticated(): boolean {
    return Boolean(getStoredToken());
  },
};

