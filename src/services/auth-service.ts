import type { AuthResponse, BackendMode, UserProfile } from '@/src/types';
import { apiRequest, ApiClientError } from '@/src/services/api-client';
import {
  getSandboxUsers,
  hashPasswordForSandbox,
  saveSandboxUsers,
  saveSession,
  seedSandboxProjectsForUser,
} from '@/src/lib/storage';
import { generateId } from '@/src/lib/utils';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  password: string;
}

function buildSandboxSession(user: UserProfile): AuthResponse {
  return {
    accessToken: `sandbox-jwt-${generateId()}`,
    refreshToken: `sandbox-refresh-${generateId()}`,
    expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24).toISOString(),
    user,
  };
}

export const authService = {
  async login(payload: LoginPayload, mode: BackendMode): Promise<AuthResponse> {
    if (mode === 'live') {
      const response = await apiRequest<AuthResponse>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify(payload),
        skipAuth: true,
      });
      saveSession(response);
      return response;
    }

    const emailNormalized = payload.email.trim().toLowerCase();
    const users = getSandboxUsers();
    const existing = users.find((u) => u.email.toLowerCase() === emailNormalized);
    if (!existing) {
      throw new ApiClientError('No local preview account found for that email. Register an account first.', 401);
    }
    const candidateHash = await hashPasswordForSandbox(payload.password);
    if (candidateHash !== existing.passwordHash) {
      throw new ApiClientError('Incorrect password for this account.', 401);
    }
    const session = buildSandboxSession({
      id: existing.id,
      fullName: existing.fullName,
      email: existing.email,
      role: existing.role,
      createdAt: existing.createdAt,
    });
    saveSession(session);
    return session;
  },

  async register(payload: RegisterPayload, mode: BackendMode): Promise<AuthResponse> {
    if (mode === 'live') {
      const response = await apiRequest<AuthResponse>('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify(payload),
        skipAuth: true,
      });
      saveSession(response);
      return response;
    }

    const emailNormalized = payload.email.trim().toLowerCase();
    const users = getSandboxUsers();
    if (users.some((u) => u.email.toLowerCase() === emailNormalized)) {
      throw new ApiClientError('An account with this email already exists in the local preview.', 409);
    }

    const passwordHash = await hashPasswordForSandbox(payload.password);
    const now = new Date().toISOString();
    const record = {
      id: generateId(),
      fullName: payload.fullName.trim(),
      email: emailNormalized,
      passwordHash,
      role: 'Developer' as const,
      createdAt: now,
    };
    saveSandboxUsers([...users, record]);

    const user: UserProfile = {
      id: record.id,
      fullName: record.fullName,
      email: record.email,
      role: record.role,
      createdAt: record.createdAt,
    };
    seedSandboxProjectsForUser(user);
    const session = buildSandboxSession(user);
    saveSession(session);
    return session;
  },

  async forgotPassword(email: string, mode: BackendMode): Promise<{ message: string; previewToken?: string }> {
    if (mode === 'live') {
      return apiRequest<{ message: string }>('/api/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
        skipAuth: true,
      });
    }
    return {
      message: 'If an account matches that email, password reset instructions have been prepared.',
      previewToken: 'DM-RESET-482910',
    };
  },

  async resetPassword(token: string, newPassword: string, mode: BackendMode): Promise<{ message: string }> {
    if (mode === 'live') {
      return apiRequest<{ message: string }>('/api/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ token, newPassword }),
        skipAuth: true,
      });
    }
    if (token.trim().length < 6) {
      throw new ApiClientError('Invalid or expired password reset token.', 400);
    }
    return { message: 'Password reset flow verified in local preview mode.' };
  },

  async logout(mode: BackendMode, refreshToken?: string): Promise<void> {
    if (mode === 'live' && refreshToken) {
      try {
        await apiRequest<void>('/api/auth/logout', {
          method: 'POST',
          body: JSON.stringify({ refreshToken }),
        });
      } catch {
        // Always clear local client session on logout
      }
    }
    saveSession(null);
  },
};
