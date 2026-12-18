// Shapes exchanged with the backend for accounts and authentication.

export interface User {
  id: number;
  fullName: string;
  email: string;
  phone?: string;
  role: string;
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
}

export interface LoginRequest {
  email: string;
  password: string;
}

/**
 * The backend currently returns token, email and role.
 * id and fullName are optional on purpose: the API may start sending them,
 * and the frontend reads them when they are there instead of inventing them.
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
