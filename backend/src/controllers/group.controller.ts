import { Request, Response, NextFunction } from 'express';
import { GroupService } from '@/services/group.service';
import {
  createGroupSchema,
  updateGroupSchema,
  groupParamsSchema,
} from '@/validators/group.validator';
import { ApiResponse } from '@/types';

export class GroupController {
  static async getAllGroups(req: Request, res: Response, next: NextFunction) {
    try {
      const currentUser = req.user!;
      const groups = await GroupService.getAllGroups(currentUser);

      res.status(200).json({
        success: true,
        data: groups,
      } as ApiResponse);
    } catch (error) {
      next(error);
    }
  }

  static async getGroupById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = groupParamsSchema.parse(req.params);
      const currentUser = req.user!;
      
      const group = await GroupService.getGroupById(id, currentUser);

      res.status(200).json({
        success: true,
        data: group,
      } as ApiResponse);
    } catch (error) {
      next(error);
    }
  }

  static async createGroup(req: Request, res: Response, next: NextFunction) {
    try {
      const validatedData = createGroupSchema.parse(req.body);
      const group = await GroupService.createGroup(validatedData);

      res.status(201).json({
        success: true,
        message: 'Group created successfully',
        data: group,
      } as ApiResponse);
    } catch (error) {
      next(error);
    }
  }

  static async updateGroup(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = groupParamsSchema.parse(req.params);
      const validatedData = updateGroupSchema.parse(req.body);
      
      const group = await GroupService.updateGroup(id, validatedData);

      res.status(200).json({
        success: true,
        message: 'Group updated successfully',
        data: group,
      } as ApiResponse);
    } catch (error) {
      next(error);
    }
  }

  static async deleteGroup(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = groupParamsSchema.parse(req.params);
      const result = await GroupService.deleteGroup(id);

      res.status(200).json({
        success: true,
        message: result.message,
      } as ApiResponse);
    } catch (error) {
      next(error);
    }
  }

  static async getGroupTeams(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = groupParamsSchema.parse(req.params);
      const currentUser = req.user!;
      
      const result = await GroupService.getGroupTeams(id, currentUser);

      res.status(200).json({
        success: true,
        data: result,
      } as ApiResponse);
    } catch (error) {
      next(error);
    }
  }
}
