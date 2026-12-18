// Shapes exchanged with the backend for accounts and authentication.

export type AccountStatus = 'ACTIVE' | 'PENDING' | 'SUSPENDED';

export interface User {
  id: number;
  fullName: string;
  email: string;
  phone?: string;
  role: string;
  status?: AccountStatus | null;
}

export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
  phone: string;
  role: string;
}

export interface UserResponse {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  role: string;
  status?: AccountStatus | null;
}

export interface LoginRequest {
  email: string;
  password: string;
}

/**
 * Current login also returns id and fullName. Keep them optional for sessions
 * or deployments that predate the updated API.
 */
export interface LoginResponse {
  token: string;
  email: string;
  role: string;
  id?: number;
  fullName?: string;
}

/** The signed-in user as the frontend knows them. */
export interface CurrentUser {
  id: number | null;
  email: string;
  role: string;
  fullName: string | null;
}
