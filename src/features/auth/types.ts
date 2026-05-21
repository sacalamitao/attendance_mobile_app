export type UserRole = "admin" | "staff" | "viewer";

export interface UserSession {
  id: string;
  email: string;
  role: UserRole;
  accessToken: string;
}

export interface ProfileRecord {
  id: string;
  email?: string;
  fullName?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface SignupPayload {
  email: string;
  password: string;
}
