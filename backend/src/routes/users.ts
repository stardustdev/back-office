import { Router, Request, Response } from 'express';
import { query } from '../config/database';
import { asyncHandler } from '../middleware/errorHandler';

const router = Router();

// GET /api/users - Get all users
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const result = await query('SELECT * FROM users ORDER BY created_at DESC');

    return res.json({
      success: true,
      data: result.rows,
      count: result.rows.length,
    });
  })
);

// GET /api/users/:id - Get user by ID
router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const result = await query('SELECT * FROM users WHERE id = $1', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: { message: 'User not found' },
      });
    }

    return res.json({
      success: true,
      data: result.rows[0],
    });
  })
);

// POST /api/users - Create new user
router.post(
  '/',
  asyncHandler(async (req, res) => {
    const { email, name } = req.body;

    if (!email || !name) {
      return res.status(400).json({
        success: false,
        error: { message: 'Email and name are required' },
      });
    }

    const result = await query(
      'INSERT INTO users (email, name) VALUES ($1, $2) RETURNING *',
      [email, name]
    );

    return res.status(201).json({
      success: true,
      data: result.rows[0],
    });
  })
);

// PUT /api/users/:id - Update user
router.put(
  '/:id',
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { email, name } = req.body;

    const result = await query(
      'UPDATE users SET email = $1, name = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3 RETURNING *',
      [email, name, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: { message: 'User not found' },
      });
    }

    return res.json({
      success: true,
      data: result.rows[0],
    });
  })
);

// DELETE /api/users/:id - Delete user
router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    const result = await query('DELETE FROM users WHERE id = $1 RETURNING *', [
      id,
    ]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: { message: 'User not found' },
      });
    }

    return res.json({
      success: true,
      message: 'User deleted successfully',
    });
  })
);

export default router;
