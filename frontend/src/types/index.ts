import type { UserRole } from '@/constants/user.constant';

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  group_id?: number;
  team_id?: number;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  created_at: string;
  updated_at: string;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface ApiError {
  message: string;
  error?: string;
}
