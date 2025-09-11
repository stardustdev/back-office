import { Router } from 'express';
import { TeamController } from '@/controllers/team.controller';
import { authenticateToken, requireManagerOrAbove } from '@/middleware/auth';

const router = Router();

// Apply authentication to all routes
router.use(authenticateToken);

// GET /api/teams - Get all teams
router.get('/', TeamController.getAllTeams);

// GET /api/teams/:id - Get team by ID
router.get('/:id', TeamController.getTeamById);

// GET /api/teams/:id/members - Get team members
router.get('/:id/members', TeamController.getTeamMembers);

// POST /api/teams - Create new team (Admin or Manager only)
router.post('/', requireManagerOrAbove, TeamController.createTeam);

// PUT /api/teams/:id - Update team (Admin or Manager only)
router.put('/:id', requireManagerOrAbove, TeamController.updateTeam);

// DELETE /api/teams/:id - Delete team (Admin or Manager only)
router.delete('/:id', requireManagerOrAbove, TeamController.deleteTeam);

export { router as teamRoutes };