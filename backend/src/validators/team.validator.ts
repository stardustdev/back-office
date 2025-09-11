import { z } from 'zod';

export const createTeamSchema = z.object({
  name: z
    .string()
    .min(2, 'Team name must be at least 2 characters')
    .max(100, 'Team name must not exceed 100 characters')
    .regex(
      /^[a-zA-Z0-9\s\-_]+$/,
      'Team name can only contain letters, numbers, spaces, hyphens, and underscores'
    ),
  group_id: z
    .string()
    .uuid('Invalid group ID format')
    .min(1, 'Group ID is required'),
  supervisor_id: z
    .string()
    .uuid('Invalid supervisor ID format')
    .min(1, 'Supervisor ID is required'),
});

export const updateTeamSchema = z.object({
  name: z
    .string()
    .min(2, 'Team name must be at least 2 characters')
    .max(100, 'Team name must not exceed 100 characters')
    .regex(
      /^[a-zA-Z0-9\s\-_]+$/,
      'Team name can only contain letters, numbers, spaces, hyphens, and underscores'
    )
    .optional(),
  group_id: z.string().uuid('Invalid group ID format').optional(),
  supervisor_id: z.string().uuid('Invalid supervisor ID format').optional(),
});

export const teamParamsSchema = z.object({
  id: z.string().uuid('Invalid team ID format'),
});

export const teamsByGroupParamsSchema = z.object({
  groupId: z.string().uuid('Invalid group ID format'),
});

export type CreateTeamInput = z.infer<typeof createTeamSchema>;
export type UpdateTeamInput = z.infer<typeof updateTeamSchema>;
export type TeamParamsInput = z.infer<typeof teamParamsSchema>;
export type TeamsByGroupParamsInput = z.infer<typeof teamsByGroupParamsSchema>;
