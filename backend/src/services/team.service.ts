import { UserRole } from '@prisma/client';
import { prisma } from '@/index';
import { AppError } from '@/middleware/errorHandler';
import { CreateTeamInput, UpdateTeamInput } from '@/validators/team.validator';
import { AuthenticatedUser } from '@/types';

export class TeamService {
  static async getAllTeams(currentUser: AuthenticatedUser) {
    let whereClause: any = {};

    // Filter based on user role
    if (currentUser.role === UserRole.MANAGER && currentUser.group_id) {
      whereClause.group_id = currentUser.group_id;
    } else if (
      currentUser.role === UserRole.SUPERVISOR &&
      currentUser.team_id
    ) {
      whereClause.id = currentUser.team_id;
    } else if (currentUser.role === UserRole.USER && currentUser.team_id) {
      whereClause.id = currentUser.team_id;
    }

    const teams = await prisma.team.findMany({
      where: whereClause,
      include: {
        group: {
          select: {
            id: true,
            name: true,
          },
        },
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
        _count: {
          select: { users: true },
        },
      },
      orderBy: { created_at: 'desc' },
    });

    return teams;
  }

  static async getTeamById(id: string, currentUser: AuthenticatedUser) {
    const team = await prisma.team.findUnique({
      where: { id },
      include: {
        group: {
          select: {
            id: true,
            name: true,
            manager: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        },
        supervisor: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
        users: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            created_at: true,
          },
        },
      },
    });

    if (!team) {
      throw new AppError('Team not found', 404);
    }

    // Check permissions
    const canAccess =
      currentUser.role === UserRole.ADMIN ||
      (currentUser.role === UserRole.MANAGER &&
        currentUser.group_id === team.group_id) ||
      (currentUser.role === UserRole.SUPERVISOR &&
        currentUser.team_id === id) ||
      (currentUser.role === UserRole.USER && currentUser.team_id === id);

    if (!canAccess) {
      throw new AppError('Insufficient permissions', 403);
    }

    return team;
  }

  static async createTeam(
    input: CreateTeamInput,
    currentUser: AuthenticatedUser
  ) {
    const { name, group_id, supervisor_id } = input;

    // Check if group exists
    const group = await prisma.group.findUnique({
      where: { id: group_id },
    });

    if (!group) {
      throw new AppError('Group not found', 404);
    }

    // Managers can only create teams in their own group
    if (
      currentUser.role === UserRole.MANAGER &&
      currentUser.group_id !== group_id
    ) {
      throw new AppError('Cannot create team in a different group', 403);
    }

    // Check if supervisor exists and has the right role
    const supervisor = await prisma.user.findUnique({
      where: { id: supervisor_id },
    });

    if (!supervisor) {
      throw new AppError('Supervisor not found', 404);
    }

    if (supervisor.role !== UserRole.SUPERVISOR) {
      throw new AppError(
        'User must have SUPERVISOR role to supervise a team',
        400
      );
    }

    // Check if supervisor is already supervising a team
    const existingTeam = await prisma.team.findUnique({
      where: { supervisor_id },
    });

    if (existingTeam) {
      throw new AppError('Supervisor is already assigned to another team', 409);
    }

    // Check if team name is unique within the group
    const existingTeamName = await prisma.team.findFirst({
      where: {
        name,
        group_id,
      },
    });

    if (existingTeamName) {
      throw new AppError('Team name already exists in this group', 409);
    }

    // Create team
    const team = await prisma.team.create({
      data: { name, group_id, supervisor_id },
      include: {
        group: {
          select: {
            id: true,
            name: true,
          },
        },
        supervisor: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    // Update supervisor's team_id and group_id
    await prisma.user.update({
      where: { id: supervisor_id },
      data: {
        team_id: team.id,
        group_id: group_id,
      },
    });

    return team;
  }

  static async updateTeam(
    id: string,
    input: UpdateTeamInput,
    currentUser: AuthenticatedUser
  ) {
    // Check if team exists
    const existingTeam = await prisma.team.findUnique({
      where: { id },
      include: { group: true },
    });

    if (!existingTeam) {
      throw new AppError('Team not found', 404);
    }

    // Managers can only update teams in their own group
    if (
      currentUser.role === UserRole.MANAGER &&
      currentUser.group_id !== existingTeam.group_id
    ) {
      throw new AppError('Cannot update team in a different group', 403);
    }

    // Check if new name already exists in the group (if name is being updated)
    if (input.name && input.name !== existingTeam.name) {
      const nameExists = await prisma.team.findFirst({
        where: {
          name: input.name,
          group_id: input.group_id || existingTeam.group_id,
          id: { not: id },
        },
      });

      if (nameExists) {
        throw new AppError('Team name already exists in this group', 409);
      }
    }

    if (
      input.supervisor_id &&
      input.supervisor_id !== existingTeam.supervisor_id
    ) {
      // Check if new supervisor exists and has the right role
      const supervisor = await prisma.user.findUnique({
        where: { id: input.supervisor_id },
      });

      if (!supervisor) {
        throw new AppError('Supervisor not found', 404);
      }

      if (supervisor.role !== UserRole.SUPERVISOR) {
        throw new AppError(
          'User must have SUPERVISOR role to supervise a team',
          400
        );
      }

      // Check if supervisor is already supervising another team
      const supervisorTeam = await prisma.team.findUnique({
        where: { supervisor_id: input.supervisor_id },
      });

      if (supervisorTeam && supervisorTeam.id !== id) {
        throw new AppError(
          'Supervisor is already assigned to another team',
          409
        );
      }

      // Update previous supervisor's team_id to null
      await prisma.user.update({
        where: { id: existingTeam.supervisor_id },
        data: { team_id: null },
      });

      // Update new supervisor's team_id and group_id
      await prisma.user.update({
        where: { id: input.supervisor_id },
        data: {
          team_id: id,
          group_id: input.group_id || existingTeam.group_id,
        },
      });
    }

    // Update team
    const updateData: any = {};
    if (input.name !== undefined) updateData.name = input.name;
    if (input.group_id !== undefined) updateData.group_id = input.group_id;
    if (input.supervisor_id !== undefined)
      updateData.supervisor_id = input.supervisor_id;

    const team = await prisma.team.update({
      where: { id },
      data: updateData,
      include: {
        group: {
          select: {
            id: true,
            name: true,
          },
        },
        supervisor: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    return team;
  }

  static async deleteTeam(id: string, currentUser: AuthenticatedUser) {
    // Check if team exists
    const existingTeam = await prisma.team.findUnique({
      where: { id },
      include: {
        users: true,
        group: true,
      },
    });

    if (!existingTeam) {
      throw new AppError('Team not found', 404);
    }

    // Managers can only delete teams in their own group
    if (
      currentUser.role === UserRole.MANAGER &&
      currentUser.group_id !== existingTeam.group_id
    ) {
      throw new AppError('Cannot delete team in a different group', 403);
    }

    // Check if team has users
    if (existingTeam.users.length > 0) {
      throw new AppError('Cannot delete team with existing users', 400);
    }

    // Update supervisor's team_id to null before deleting
    await prisma.user.update({
      where: { id: existingTeam.supervisor_id },
      data: { team_id: null },
    });

    await prisma.team.delete({ where: { id } });

    return { message: 'Team deleted successfully' };
  }

  static async getTeamMembers(id: string, currentUser: AuthenticatedUser) {
    const team = await prisma.team.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        group_id: true,
      },
    });

    if (!team) {
      throw new AppError('Team not found', 404);
    }

    // Check permissions
    const canAccess =
      currentUser.role === UserRole.ADMIN ||
      (currentUser.role === UserRole.MANAGER &&
        currentUser.group_id === team.group_id) ||
      (currentUser.role === UserRole.SUPERVISOR &&
        currentUser.team_id === id) ||
      (currentUser.role === UserRole.USER && currentUser.team_id === id);

    if (!canAccess) {
      throw new AppError('Insufficient permissions', 403);
    }

    const members = await prisma.user.findMany({
      where: { team_id: id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        created_at: true,
      },
      orderBy: { created_at: 'desc' },
    });

    return { team, members };
  }
}
