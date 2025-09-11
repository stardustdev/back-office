import { Router } from 'express';
import { AuthController } from '@/controllers/auth.controller';
import { authenticateToken } from '@/middleware/auth';

const router = Router();

// POST /api/auth/login
router.post('/login', AuthController.login);

// POST /api/auth/register
router.post('/register', AuthController.register);

// POST /api/auth/logout
router.post('/logout', AuthController.logout);

// GET /api/auth/me - Get current user info
router.get('/me', authenticateToken, AuthController.me);

export { router as authRoutes };
