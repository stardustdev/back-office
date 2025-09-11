import { UserRole } from '@prisma/client';
import { prisma } from '@/index';
import { AppError } from '@/middleware/errorHandler';
import {
  CreateGroupInput,
  UpdateGroupInput,
} from '@/validators/group.validator';
import { AuthenticatedUser } from '@/types';

export class GroupService {
  static async getAllGroups(currentUser: AuthenticatedUser) {
    let whereClause: any = {};

    // Filter based on user role
    if (currentUser.role === UserRole.MANAGER && currentUser.group_id) {
      whereClause.id = currentUser.group_id;
    }

    const groups = await prisma.group.findMany({
      where: whereClause,
      include: {
        manager: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        teams: {
          include: {
            supervisor: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
            _count: {
              select: { users: true },
            },
          },
        },
        _count: {
          select: { users: true },
        },
      },
      orderBy: { created_at: 'desc' },
    });

    return groups;
  }

  static async getGroupById(id: string, currentUser: AuthenticatedUser) {
    // Check permissions
    if (
      currentUser.role !== UserRole.ADMIN &&
      currentUser.role !== UserRole.MANAGER &&
      currentUser.group_id !== id
    ) {
      throw new AppError('Insufficient permissions', 403);
    }

    const group = await prisma.group.findUnique({
      where: { id },
      include: {
        manager: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
        teams: {
          include: {
            supervisor: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
            users: {
              select: {
                id: true,
                name: true,
                email: true,
                role: true,
              },
            },
          },
        },
        users: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            team_id: true,
          },
        },
      },
    });

    if (!group) {
      throw new AppError('Group not found', 404);
    }

    return group;
  }

  static async createGroup(input: CreateGroupInput) {
    const { name, manager_id } = input;

    // Check if group name already exists
    const existingGroup = await prisma.group.findFirst({
      where: { name },
    });

    if (existingGroup) {
      throw new AppError('Group name already exists', 409);
    }

    // Check if manager exists and has the right role
    const manager = await prisma.user.findUnique({
      where: { id: manager_id },
    });

    if (!manager) {
      throw new AppError('Manager not found', 404);
    }

    if (manager.role !== UserRole.MANAGER) {
      throw new AppError('User must have MANAGER role to manage a group', 400);
    }

    // Check if manager is already managing a group
    const existingManagedGroup = await prisma.group.findUnique({
      where: { manager_id },
    });

    if (existingManagedGroup) {
      throw new AppError('Manager is already assigned to another group', 409);
    }

    // Create group
    const group = await prisma.group.create({
      data: { name, manager_id },
      include: {
        manager: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    // Update manager's group_id
    await prisma.user.update({
      where: { id: manager_id },
      data: { group_id: group.id },
    });

    return group;
  }

  static async updateGroup(id: string, input: UpdateGroupInput) {
    // Check if group exists
    const existingGroup = await prisma.group.findUnique({
      where: { id },
    });

    if (!existingGroup) {
      throw new AppError('Group not found', 404);
    }

    // Check if new name already exists (if name is being updated)
    if (input.name && input.name !== existingGroup.name) {
      const nameExists = await prisma.group.findFirst({
        where: { name: input.name },
      });

      if (nameExists) {
        throw new AppError('Group name already exists', 409);
      }
    }

    if (input.manager_id) {
      // Check if new manager exists and has the right role
      const manager = await prisma.user.findUnique({
        where: { id: input.manager_id },
      });

      if (!manager) {
        throw new AppError('Manager not found', 404);
      }

      if (manager.role !== UserRole.MANAGER) {
        throw new AppError(
          'User must have MANAGER role to manage a group',
          400
        );
      }

      // Check if manager is already managing another group
      const managerGroup = await prisma.group.findUnique({
        where: { manager_id: input.manager_id },
      });

      if (managerGroup && managerGroup.id !== id) {
        throw new AppError('Manager is already assigned to another group', 409);
      }

      // Update previous manager's group_id to null
      if (existingGroup.manager_id !== input.manager_id) {
        await prisma.user.update({
          where: { id: existingGroup.manager_id },
          data: { group_id: null },
        });

        // Update new manager's group_id
        await prisma.user.update({
          where: { id: input.manager_id },
          data: { group_id: id },
        });
      }
    }

    // Update group
    const updateData: any = {};
    if (input.name !== undefined) updateData.name = input.name;
    if (input.manager_id !== undefined)
      updateData.manager_id = input.manager_id;

    const group = await prisma.group.update({
      where: { id },
      data: updateData,
      include: {
        manager: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    return group;
  }

  static async deleteGroup(id: string) {
    // Check if group exists
    const existingGroup = await prisma.group.findUnique({
      where: { id },
      include: {
        teams: true,
        users: true,
      },
    });

    if (!existingGroup) {
      throw new AppError('Group not found', 404);
    }

    // Check if group has teams or users
    if (existingGroup.teams.length > 0) {
      throw new AppError('Cannot delete group with existing teams', 400);
    }

    if (existingGroup.users.length > 0) {
      throw new AppError('Cannot delete group with existing users', 400);
    }

    // Update manager's group_id to null before deleting
    await prisma.user.update({
      where: { id: existingGroup.manager_id },
      data: { group_id: null },
    });

    await prisma.group.delete({ where: { id } });

    return { message: 'Group deleted successfully' };
  }

  static async getGroupTeams(id: string, currentUser: AuthenticatedUser) {
    // Check permissions
    if (
      currentUser.role !== UserRole.ADMIN &&
      currentUser.role !== UserRole.MANAGER &&
      currentUser.group_id !== id
    ) {
      throw new AppError('Insufficient permissions', 403);
    }

    const group = await prisma.group.findUnique({
      where: { id },
      select: { id: true, name: true },
    });

    if (!group) {
      throw new AppError('Group not found', 404);
    }

    const teams = await prisma.team.findMany({
      where: { group_id: id },
      include: {
        supervisor: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        _count: {
          select: { users: true },
        },
      },
      orderBy: { created_at: 'desc' },
    });

    return { group, teams };
  }
}
