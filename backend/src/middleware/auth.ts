import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { UserRole } from '@prisma/client';
import { prisma } from '@/index';
import { AppError } from '@/middleware/errorHandler';
import { AuthenticatedUser, JWTPayload } from '@/types';

// Extend Express Request type
declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

export const authenticateToken = async (
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      throw new AppError('Access token required', 401);
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as JWTPayload;

    // Fetch fresh user data from database
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        group_id: true,
        team_id: true,
      },
    });

    if (!user) {
      throw new AppError('User not found', 401);
    }

    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};

export const requireRole = (allowedRoles: UserRole[]) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      throw new AppError('Authentication required', 401);
    }

    if (!allowedRoles.includes(req.user.role)) {
      throw new AppError('Insufficient permissions', 403);
    }

    next();
  };
};

export const requireAdmin = requireRole([UserRole.ADMIN]);

export const requireManagerOrAbove = requireRole([
  UserRole.ADMIN,
  UserRole.MANAGER,
]);

export const requireSupervisorOrAbove = requireRole([
  UserRole.ADMIN,
  UserRole.MANAGER,
  UserRole.SUPERVISOR,
]);

// Role hierarchy helper
const roleHierarchy: Record<UserRole, number> = {
  [UserRole.ADMIN]: 4,
  [UserRole.MANAGER]: 3,
  [UserRole.SUPERVISOR]: 2,
  [UserRole.USER]: 1,
};

export const hasHigherOrEqualRole = (
  userRole: UserRole,
  requiredRole: UserRole
): boolean => {
  return roleHierarchy[userRole] >= roleHierarchy[requiredRole];
};

export const canManageUser = (
  managerRole: UserRole,
  targetRole: UserRole
): boolean => {
  return roleHierarchy[managerRole] > roleHierarchy[targetRole];
};

// Middleware to check if user can manage specific resources
export const canManageUserResource = async (
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const currentUser = req.user!;
    const targetUserId = req.params.id;

    // Admins can manage everyone except other admins
    if (currentUser.role === UserRole.ADMIN) {
      const targetUser = await prisma.user.findUnique({
        where: { id: targetUserId },
        select: { role: true },
      });

      if (
        targetUser?.role === UserRole.ADMIN &&
        currentUser.id !== targetUserId
      ) {
        throw new AppError('Cannot manage other administrators', 403);
      }
      return next();
    }

    // Managers can manage users in their group
    if (currentUser.role === UserRole.MANAGER && currentUser.group_id) {
      const targetUser = await prisma.user.findUnique({
        where: { id: targetUserId },
        select: { role: true, group_id: true },
      });

      if (
        targetUser &&
        targetUser.group_id === currentUser.group_id &&
        canManageUser(currentUser.role, targetUser.role)
      ) {
        return next();
      }
    }

    // Supervisors can manage users in their team
    if (currentUser.role === UserRole.SUPERVISOR && currentUser.team_id) {
      const targetUser = await prisma.user.findUnique({
        where: { id: targetUserId },
        select: { role: true, team_id: true },
      });

      if (
        targetUser &&
        targetUser.team_id === currentUser.team_id &&
        targetUser.role === UserRole.USER
      ) {
        return next();
      }
    }

    // Users can only manage themselves
    if (currentUser.id === targetUserId) {
      return next();
    }

    throw new AppError('Insufficient permissions to manage this user', 403);
  } catch (error) {
    next(error);
  }
};
