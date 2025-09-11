import { Request, Response, NextFunction } from 'express';
import { AuthService } from '@/services/auth.service';
import { loginSchema, registerSchema } from '@/validators/auth.validator';
import { ApiResponse } from '@/types';

export class AuthController {
  static async login(req: Request, res: Response, next: NextFunction) {
    try {
      const validatedData = loginSchema.parse(req.body);
      const result = await AuthService.login(validatedData);

      res.status(200).json({
        success: true,
        message: 'Login successful',
        data: result,
      } as ApiResponse);
    } catch (error) {
      next(error);
    }
  }

  static async register(req: Request, res: Response, next: NextFunction) {
    try {
      const validatedData = registerSchema.parse(req.body);
      const result = await AuthService.register(validatedData);

      res.status(201).json({
        success: true,
        message: 'User registered successfully',
        data: result,
      } as ApiResponse);
    } catch (error) {
      next(error);
    }
  }

  static logout(_req: Request, res: Response) {
    // In a stateless JWT setup, logout is handled client-side
    res.status(200).json({
      success: true,
      message: 'Logout successful',
    } as ApiResponse);
  }

  static async me(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user!.id;
      const user = await AuthService.validateToken(userId);

      res.status(200).json({
        success: true,
        data: user,
      } as ApiResponse);
    } catch (error) {
      next(error);
    }
  }
}
