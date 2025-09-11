import { z } from 'zod';

export const createGroupSchema = z.object({
  name: z
    .string()
    .min(2, 'Group name must be at least 2 characters')
    .max(100, 'Group name must not exceed 100 characters')
    .regex(
      /^[a-zA-Z0-9\s\-_]+$/,
      'Group name can only contain letters, numbers, spaces, hyphens, and underscores'
    ),
  manager_id: z
    .string()
    .uuid('Invalid manager ID format')
    .min(1, 'Manager ID is required'),
});

export const updateGroupSchema = z.object({
  name: z
    .string()
    .min(2, 'Group name must be at least 2 characters')
    .max(100, 'Group name must not exceed 100 characters')
    .regex(
      /^[a-zA-Z0-9\s\-_]+$/,
      'Group name can only contain letters, numbers, spaces, hyphens, and underscores'
    )
    .optional(),
  manager_id: z.string().uuid('Invalid manager ID format').optional(),
});

export const groupParamsSchema = z.object({
  id: z.string().uuid('Invalid group ID format'),
});

export type CreateGroupInput = z.infer<typeof createGroupSchema>;
export type UpdateGroupInput = z.infer<typeof updateGroupSchema>;
export type GroupParamsInput = z.infer<typeof groupParamsSchema>;
