export const UserRole = {
  // System Administrator - highest level access
  ADMIN: 'admin',

  // Group Manager - manages multiple teams within a group
  MANAGER: 'manager',

  // Team Supervisor - manages a specific team
  SUPERVISOR: 'supervisor',

  // Regular User - member of a team
  USER: 'user',
} as const;

export type UserRole = (typeof UserRole)[keyof typeof UserRole];

// Role hierarchy levels for permission checking
export const RoleHierarchy = {
  [UserRole.ADMIN]: 4,
  [UserRole.MANAGER]: 3,
  [UserRole.SUPERVISOR]: 2,
  [UserRole.USER]: 1,
} as const;

// Role display names
export const RoleDisplayNames = {
  [UserRole.ADMIN]: 'Administrator',
  [UserRole.MANAGER]: 'Manager',
  [UserRole.SUPERVISOR]: 'Supervisor',
  [UserRole.USER]: 'User',
} as const;

// Helper functions for role checking
export const hasHigherOrEqualRole = (
  userRole: UserRole,
  requiredRole: UserRole
): boolean => {
  return RoleHierarchy[userRole] >= RoleHierarchy[requiredRole];
};

export const canManageRole = (
  managerRole: UserRole,
  targetRole: UserRole
): boolean => {
  return RoleHierarchy[managerRole] > RoleHierarchy[targetRole];
};
