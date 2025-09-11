import { UserRole } from '@prisma/client';

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export interface AuthenticatedUser {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  group_id: string | null;
  team_id: string | null;
}

export interface JWTPayload {
  userId: string;
  email: string;
  role: UserRole;
  iat?: number;
  exp?: number;
}

export interface CreateUserInput {
  email: string;
  name: string;
  password: string;
  role: UserRole;
  group_id?: string;
  team_id?: string;
}

export interface UpdateUserInput {
  email?: string;
  name?: string;
  role?: UserRole;
  group_id?: string;
  team_id?: string;
}

export interface CreateGroupInput {
  name: string;
  manager_id: string;
}

export interface UpdateGroupInput {
  name?: string;
  manager_id?: string;
}

export interface CreateTeamInput {
  name: string;
  group_id: string;
  supervisor_id: string;
}

export interface UpdateTeamInput {
  name?: string;
  group_id?: string;
  supervisor_id?: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput {
  email: string;
  name: string;
  password: string;
}
