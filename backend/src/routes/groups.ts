import { Router } from 'express';
import { GroupController } from '@/controllers/group.controller';
import { authenticateToken, requireAdmin } from '@/middleware/auth';

const router = Router();

// Apply authentication to all routes
router.use(authenticateToken);

// GET /api/groups - Get all groups
router.get('/', GroupController.getAllGroups);

// GET /api/groups/:id - Get group by ID
router.get('/:id', GroupController.getGroupById);

// GET /api/groups/:id/teams - Get teams in a group
router.get('/:id/teams', GroupController.getGroupTeams);

// POST /api/groups - Create new group (Admin only)
router.post('/', requireAdmin, GroupController.createGroup);

// PUT /api/groups/:id - Update group (Admin only)
router.put('/:id', requireAdmin, GroupController.updateGroup);

// DELETE /api/groups/:id - Delete group (Admin only)
router.delete('/:id', requireAdmin, GroupController.deleteGroup);

export { router as groupRoutes };
