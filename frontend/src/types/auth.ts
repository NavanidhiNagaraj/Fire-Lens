export type UserRole = 'ADMIN' | 'NGO' | 'COMMUNITY';

export interface UserResponse {
  id: number;
  email: string;
  full_name: string;
  role: UserRole;
  organization?: string | null;
  phone_number?: string | null;
  is_active: boolean;
  created_at: string;
}

export interface Token {
  access_token: string;
  token_type: string;
  user: UserResponse;
}

export interface UserRegisterInput {
  email: string;
  password: string;
  full_name: string;
  role?: UserRole;
  organization?: string;
  phone_number?: string;
}

export interface UserLoginInput {
  username: string; // email in OAuth2
  password: string;
}
