import { Request, Response, NextFunction } from 'express';
import { UserService } from '@/services/user.service';
import {
  createUserSchema,
  updateUserSchema,
  updateUserPasswordSchema,
  paginationSchema,
} from '@/validators/user.validator';
import { ApiResponse, PaginatedResponse } from '@/types';
import { z } from 'zod';

const userParamsSchema = z.object({
  id: z.string().uuid('Invalid user ID format'),
});

export class UserController {
  static async getAllUsers(req: Request, res: Response, next: NextFunction) {
    try {
      const pagination = paginationSchema.parse(req.query);
      const currentUser = req.user!;
      
      const result = await UserService.getAllUsers(currentUser, pagination);

      res.status(200).json({
        success: true,
        data: result.users,
        pagination: result.pagination,
      } as PaginatedResponse<(typeof result.users)[0]>);
    } catch (error) {
      next(error);
    }
  }

  static async getUserById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = userParamsSchema.parse(req.params);
      const user = await UserService.getUserById(id);

      res.status(200).json({
        success: true,
        data: user,
      } as ApiResponse);
    } catch (error) {
      next(error);
    }
  }

  static async createUser(req: Request, res: Response, next: NextFunction) {
    try {
      const validatedData = createUserSchema.parse(req.body);
      const user = await UserService.createUser(validatedData);

      res.status(201).json({
        success: true,
        message: 'User created successfully',
        data: user,
      } as ApiResponse);
    } catch (error) {
      next(error);
    }
  }

  static async updateUser(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = userParamsSchema.parse(req.params);
      const validatedData = updateUserSchema.parse(req.body);
      
      const user = await UserService.updateUser(id, validatedData);

      res.status(200).json({
        success: true,
        message: 'User updated successfully',
        data: user,
      } as ApiResponse);
    } catch (error) {
      next(error);
    }
  }

  static async updateUserPassword(
    req: Request,
    res: Response,
    next: NextFunction
  ) {
    try {
      const { id } = userParamsSchema.parse(req.params);
      const validatedData = updateUserPasswordSchema.parse(req.body);
      
      const result = await UserService.updateUserPassword(id, validatedData);

      res.status(200).json({
        success: true,
        message: result.message,
      } as ApiResponse);
    } catch (error) {
      next(error);
    }
  }

  static async deleteUser(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = userParamsSchema.parse(req.params);
      const result = await UserService.deleteUser(id);

      res.status(200).json({
        success: true,
        message: result.message,
      } as ApiResponse);
    } catch (error) {
      next(error);
    }
  }
}
