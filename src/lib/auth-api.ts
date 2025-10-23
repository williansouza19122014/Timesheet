import { apiFetch } from "./api-client";

export type AuthRole = "ADMIN" | "MANAGER" | "EMPLOYEE" | "USER";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: AuthRole;
  tenantId?: string | null;
  permissions: string[];
  isMaster?: boolean;
  mustChangePassword?: boolean;
  photo?: string | null;
  position?: string | null;
  department?: string | null;
}

export interface AuthResponse {
  token: string;
  user: AuthUser;
}

export async function login(payload: { email: string; password: string }) {
  return apiFetch<AuthResponse>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function register(payload: { name: string; email: string; password: string }) {
  return apiFetch<AuthResponse>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function fetchProfile() {
  return apiFetch<{ user: AuthUser }>("/api/auth/me");
}

export async function forgotPassword(payload: { email: string }) {
  return apiFetch<void>("/api/auth/forgot-password", {
    method: "POST",
    body: JSON.stringify(payload),
    skipJson: true,
  });
}

export async function changePassword(payload: { currentPassword: string; newPassword: string }) {
  return apiFetch<AuthResponse>("/api/auth/change-password", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

