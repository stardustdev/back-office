import { UserRole } from '@prisma/client';
import { prisma } from '@/index';
import { AppError } from '@/middleware/errorHandler';
import { hashPassword, validatePassword, comparePassword } from '@/utils/auth';
import {
  CreateUserInput,
  UpdateUserInput,
  UpdateUserPasswordInput,
  PaginationQuery,
} from '@/validators/user.validator';
import { AuthenticatedUser } from '@/types';

export class UserService {
  static async getAllUsers(
    currentUser: AuthenticatedUser,
    pagination: PaginationQuery
  ) {
    const { page, limit, sortBy, sortOrder } = pagination;
    const skip = (page - 1) * limit;

    let whereClause: any = {};

    // Filter based on user role
    if (currentUser.role === UserRole.MANAGER && currentUser.group_id) {
      whereClause.group_id = currentUser.group_id;
    } else if (
      currentUser.role === UserRole.SUPERVISOR &&
      currentUser.team_id
    ) {
      whereClause.team_id = currentUser.team_id;
    } else if (currentUser.role === UserRole.USER) {
      whereClause.id = currentUser.id; // Users can only see themselves
    }

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where: whereClause,
        skip,
        take: limit,
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          group_id: true,
          team_id: true,
          created_at: true,
          updated_at: true,
          group: {
            select: { id: true, name: true },
          },
          team: {
            select: { id: true, name: true },
          },
        },
        orderBy: { [sortBy]: sortOrder },
      }),
      prisma.user.count({ where: whereClause }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      users,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
    };
  }

  static async getUserById(id: string) {
    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        group_id: true,
        team_id: true,
        created_at: true,
        updated_at: true,
        group: {
          select: { id: true, name: true },
        },
        team: {
          select: { id: true, name: true },
        },
      },
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }

    return user;
  }

  static async createUser(input: CreateUserInput) {
    const { email, name, password, role, group_id, team_id } = input;

    // Validate password strength
    const passwordValidation = validatePassword(password);
    if (!passwordValidation.valid) {
      throw new AppError(passwordValidation.message!, 400);
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new AppError('User with this email already exists', 409);
    }

    // Validate group and team assignments
    if (group_id) {
      const group = await prisma.group.findUnique({ where: { id: group_id } });
      if (!group) {
        throw new AppError('Group not found', 404);
      }
    }

    if (team_id) {
      const team = await prisma.team.findUnique({ where: { id: team_id } });
      if (!team) {
        throw new AppError('Team not found', 404);
      }

      // Ensure team belongs to the specified group
      if (group_id && team.group_id !== group_id) {
        throw new AppError('Team does not belong to the specified group', 400);
      }
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Create user
    const createData: any = {
      email,
      name,
      password: hashedPassword,
      role,
    };

    if (group_id) createData.group_id = group_id;
    if (team_id) createData.team_id = team_id;

    const user = await prisma.user.create({
      data: createData,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        group_id: true,
        team_id: true,
        created_at: true,
        updated_at: true,
      },
    });

    return user;
  }

  static async updateUser(id: string, input: UpdateUserInput) {
    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { id },
    });

    if (!existingUser) {
      throw new AppError('User not found', 404);
    }

    // If email is being updated, check for conflicts
    if (input.email && input.email !== existingUser.email) {
      const emailExists = await prisma.user.findUnique({
        where: { email: input.email },
      });

      if (emailExists) {
        throw new AppError('Email already in use', 409);
      }
    }

    // Validate group and team assignments
    if (input.group_id) {
      const group = await prisma.group.findUnique({
        where: { id: input.group_id },
      });
      if (!group) {
        throw new AppError('Group not found', 404);
      }
    }

    if (input.team_id) {
      const team = await prisma.team.findUnique({
        where: { id: input.team_id },
      });
      if (!team) {
        throw new AppError('Team not found', 404);
      }

      // Ensure team belongs to the specified group
      if (input.group_id && team.group_id !== input.group_id) {
        throw new AppError('Team does not belong to the specified group', 400);
      }
    }

    // Update user
    const updateData: any = {};
    if (input.email !== undefined) updateData.email = input.email;
    if (input.name !== undefined) updateData.name = input.name;
    if (input.role !== undefined) updateData.role = input.role;
    if (input.group_id !== undefined) updateData.group_id = input.group_id;
    if (input.team_id !== undefined) updateData.team_id = input.team_id;

    const user = await prisma.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        group_id: true,
        team_id: true,
        created_at: true,
        updated_at: true,
      },
    });

    return user;
  }

  static async updateUserPassword(id: string, input: UpdateUserPasswordInput) {
    const { current_password, new_password } = input;

    // Get user with password
    const user = await prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      throw new AppError('User not found', 404);
    }

    // Verify current password
    const isCurrentPasswordValid = await comparePassword(
      current_password,
      user.password
    );

    if (!isCurrentPasswordValid) {
      throw new AppError('Current password is incorrect', 400);
    }

    // Validate new password strength
    const passwordValidation = validatePassword(new_password);
    if (!passwordValidation.valid) {
      throw new AppError(passwordValidation.message!, 400);
    }

    // Hash new password
    const hashedNewPassword = await hashPassword(new_password);

    // Update password
    await prisma.user.update({
      where: { id },
      data: { password: hashedNewPassword },
    });

    return { message: 'Password updated successfully' };
  }

  static async deleteUser(id: string) {
    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { id },
    });

    if (!existingUser) {
      throw new AppError('User not found', 404);
    }

    // Prevent deleting the last admin
    if (existingUser.role === UserRole.ADMIN) {
      const adminCount = await prisma.user.count({
        where: { role: UserRole.ADMIN },
      });

      if (adminCount <= 1) {
        throw new AppError('Cannot delete the last administrator', 400);
      }
    }

    // Check if user is managing a group
    const managedGroup = await prisma.group.findUnique({
      where: { manager_id: id },
    });

    if (managedGroup) {
      throw new AppError('Cannot delete user who is managing a group', 400);
    }

    // Check if user is supervising a team
    const supervisedTeam = await prisma.team.findUnique({
      where: { supervisor_id: id },
    });

    if (supervisedTeam) {
      throw new AppError('Cannot delete user who is supervising a team', 400);
    }

    await prisma.user.delete({ where: { id } });

    return { message: 'User deleted successfully' };
  }
}
