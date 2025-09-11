import type { UserRole } from '@/constants/user.constant';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  group_id: string | null;
  team_id: string | null;
  created_at: string;
  updated_at: string;
  group?: {
    id: string;
    name: string;
  };
  team?: {
    id: string;
    name: string;
  };
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  name: string;
  password: string;
}

export interface AuthResponse {
  success: boolean;
  message?: string;
  data: {
    user: AuthUser;
    token: string;
  };
}

export interface AuthError {
  success: false;
  message: string;
  error?: string;
}

export interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  isLoading: boolean;
  login: (credentials: LoginCredentials) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}
