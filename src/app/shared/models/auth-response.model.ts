import { User } from './user.model';

export interface AuthResponse {
  token: string;
  refreshToken: string;
  user: User;
  expiresIn: number;
  refreshExpiresIn: number;
}

export interface LoginRequest {
  email: string;
  password: string;
}

