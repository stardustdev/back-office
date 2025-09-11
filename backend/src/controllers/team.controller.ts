import { Request, Response, NextFunction } from 'express';
import { TeamService } from '@/services/team.service';
import {
  createTeamSchema,
  updateTeamSchema,
  teamParamsSchema,
} from '@/validators/team.validator';
import { ApiResponse } from '@/types';

export class TeamController {
  static async getAllTeams(req: Request, res: Response, next: NextFunction) {
    try {
      const currentUser = req.user!;
      const teams = await TeamService.getAllTeams(currentUser);

      res.status(200).json({
        success: true,
        data: teams,
      } as ApiResponse);
    } catch (error) {
      next(error);
    }
  }

  static async getTeamById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = teamParamsSchema.parse(req.params);
      const currentUser = req.user!;
      
      const team = await TeamService.getTeamById(id, currentUser);

      res.status(200).json({
        success: true,
        data: team,
      } as ApiResponse);
    } catch (error) {
      next(error);
    }
  }

  static async createTeam(req: Request, res: Response, next: NextFunction) {
    try {
      const validatedData = createTeamSchema.parse(req.body);
      const currentUser = req.user!;
      
      const team = await TeamService.createTeam(validatedData, currentUser);

      res.status(201).json({
        success: true,
        message: 'Team created successfully',
        data: team,
      } as ApiResponse);
    } catch (error) {
      next(error);
    }
  }

  static async updateTeam(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = teamParamsSchema.parse(req.params);
      const validatedData = updateTeamSchema.parse(req.body);
      const currentUser = req.user!;
      
      const team = await TeamService.updateTeam(id, validatedData, currentUser);

      res.status(200).json({
        success: true,
        message: 'Team updated successfully',
        data: team,
      } as ApiResponse);
    } catch (error) {
      next(error);
    }
  }

  static async deleteTeam(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = teamParamsSchema.parse(req.params);
      const currentUser = req.user!;
      
      const result = await TeamService.deleteTeam(id, currentUser);

      res.status(200).json({
        success: true,
        message: result.message,
      } as ApiResponse);
    } catch (error) {
      next(error);
    }
  }

  static async getTeamMembers(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = teamParamsSchema.parse(req.params);
      const currentUser = req.user!;
      
      const result = await TeamService.getTeamMembers(id, currentUser);

      res.status(200).json({
        success: true,
        data: result,
      } as ApiResponse);
    } catch (error) {
      next(error);
    }
  }
}
