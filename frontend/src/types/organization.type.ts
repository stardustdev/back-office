import type { UserRole } from '@/constants/user.constant';

export interface Group {
  id: number;
  name: string;
  description?: string;
  group_lead_id: number;
  created_at: string;
  updated_at: string;
}

export interface Team {
  id: number;
  name: string;
  description?: string;
  group_id: number;
  team_lead_id: number;
  created_at: string;
  updated_at: string;
}

export interface UserWithOrganization {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  group_id?: number;
  team_id?: number;
  created_at: string;
  updated_at: string;

  // Populated relationships
  group?: Group;
  team?: Team;
}

export interface OrganizationHierarchy {
  groups: Array<{
    group: Group;
    group_lead: UserWithOrganization;
    teams: Array<{
      team: Team;
      team_lead: UserWithOrganization;
      members: UserWithOrganization[];
    }>;
  }>;
  admins: UserWithOrganization[];
}

// Utility types for specific organizational contexts
export interface GroupWithDetails extends Group {
  group_lead: UserWithOrganization;
  teams: TeamWithDetails[];
  total_members: number;
}

export interface TeamWithDetails extends Team {
  team_lead: UserWithOrganization;
  members: UserWithOrganization[];
  group: Group;
}

// Permission context for role-based access
export interface UserPermissionContext {
  user: UserWithOrganization;
  can_manage_groups: boolean;
  can_manage_teams: boolean;
  can_manage_users: boolean;
  managed_groups: number[];
  managed_teams: number[];
}
