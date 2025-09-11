import { Router } from 'express';
import { UserController } from '@/controllers/user.controller';
import {
  authenticateToken,
  requireAdmin,
  canManageUserResource,
} from '@/middleware/auth';

const router = Router();

// Apply authentication to all routes
router.use(authenticateToken);

// GET /api/users - Get all users with pagination
router.get('/', UserController.getAllUsers);

// GET /api/users/:id - Get user by ID
router.get('/:id', canManageUserResource, UserController.getUserById);

// POST /api/users - Create new user (Admin only)
router.post('/', requireAdmin, UserController.createUser);

// PUT /api/users/:id - Update user
router.put('/:id', canManageUserResource, UserController.updateUser);

// PUT /api/users/:id/password - Update user password
router.put(
  '/:id/password',
  canManageUserResource,
  UserController.updateUserPassword
);

// DELETE /api/users/:id - Delete user (Admin only)
router.delete('/:id', requireAdmin, UserController.deleteUser);

export { router as userRoutes };
