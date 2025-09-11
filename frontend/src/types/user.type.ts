import type { UserRole } from '@/constants/user.constant';

export interface IUser {
  id: string;
  email: string;
  name: string;
  password: string;
  role: UserRole;
  group_id?: number;
  team_id?: number;
  created_at: string;
  updated_at: string;
}

// Lightweight user interface for basic operations
export interface UserBasic {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}

// Extended user interface with organizational context
export interface UserExtended extends UserBasic {
  group_id?: number;
  team_id?: number;
  created_at: string;
  updated_at: string;
}
