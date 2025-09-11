import {
  UserRole,
  RoleHierarchy,
  RoleDisplayNames,
} from '@/constants/user.constant';
import type {
  UserWithOrganization,
  UserPermissionContext,
} from '@/types/organization.type';

/**
 * Check if a user has permission to perform an action based on role hierarchy
 */
export const hasPermission = (
  userRole: UserRole,
  requiredRole: UserRole
): boolean => {
  return RoleHierarchy[userRole] >= RoleHierarchy[requiredRole];
};

/**
 * Check if a user can manage another user based on role hierarchy
 */
export const canManageUser = (
  managerRole: UserRole,
  targetRole: UserRole
): boolean => {
  return RoleHierarchy[managerRole] > RoleHierarchy[targetRole];
};

/**
 * Get display name for a role
 */
export const getRoleDisplayName = (role: UserRole): string => {
  return RoleDisplayNames[role];
};

/**
 * Check if user is an admin
 */
export const isAdmin = (user: UserWithOrganization): boolean => {
  return user.role === UserRole.ADMIN;
};

/**
 * Check if user is a manager
 */
export const isManager = (user: UserWithOrganization): boolean => {
  return user.role === UserRole.MANAGER;
};

/**
 * Check if user is a supervisor
 */
export const isSupervisor = (user: UserWithOrganization): boolean => {
  return user.role === UserRole.SUPERVISOR;
};

/**
 * Check if user has leadership role (manager or supervisor)
 */
export const isLeader = (user: UserWithOrganization): boolean => {
  return isManager(user) || isSupervisor(user);
};

/**
 * Get permission context for a user
 */
export const getUserPermissionContext = (
  user: UserWithOrganization
): UserPermissionContext => {
  const canManageGroups = isAdmin(user);
  const canManageTeams = isAdmin(user) || isManager(user);
  const canManageUsers = isAdmin(user) || isManager(user) || isSupervisor(user);

  const managedGroups: number[] = [];
  const managedTeams: number[] = [];

  if (isAdmin(user)) {
    // Admins can manage all groups and teams (would need to fetch from API)
  } else if (isManager(user) && user.group_id) {
    managedGroups.push(user.group_id);
    // Managers can manage all teams in their group (would need to fetch from API)
  } else if (isSupervisor(user) && user.team_id) {
    managedTeams.push(user.team_id);
  }

  return {
    user,
    can_manage_groups: canManageGroups,
    can_manage_teams: canManageTeams,
    can_manage_users: canManageUsers,
    managed_groups: managedGroups,
    managed_teams: managedTeams,
  };
};

/**
 * Filter users based on what the current user can manage
 */
export const getManageableUsers = (
  currentUser: UserWithOrganization,
  allUsers: UserWithOrganization[]
): UserWithOrganization[] => {
  if (isAdmin(currentUser)) {
    return allUsers.filter((user) => !isAdmin(user));
  }

  if (isManager(currentUser)) {
    return allUsers.filter(
      (user) =>
        user.group_id === currentUser.group_id &&
        !isAdmin(user) &&
        !isManager(user)
    );
  }

  if (isSupervisor(currentUser)) {
    return allUsers.filter(
      (user) =>
        user.team_id === currentUser.team_id && user.role === UserRole.USER
    );
  }

  return [];
};

/**
 * Get all possible roles that a user can assign to others
 */
export const getAssignableRoles = (managerRole: UserRole): UserRole[] => {
  switch (managerRole) {
    case UserRole.ADMIN:
      return [UserRole.MANAGER, UserRole.SUPERVISOR, UserRole.USER];
    case UserRole.MANAGER:
      return [UserRole.SUPERVISOR, UserRole.USER];
    case UserRole.SUPERVISOR:
      return [UserRole.USER];
    default:
      return [];
  }
};
