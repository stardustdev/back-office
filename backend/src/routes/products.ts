import { Router, Request, Response } from 'express';
import { query } from '../config/database';
import { asyncHandler } from '../middleware/errorHandler';

const router = Router();

// GET /api/products - Get all products
router.get(
  '/',
  asyncHandler(async (req: Request, res: Response) => {
    const result = await query(
      'SELECT * FROM products ORDER BY created_at DESC'
    );

    res.json({
      success: true,
      data: result.rows,
      count: result.rows.length,
    });
  })
);

// GET /api/products/:id - Get product by ID
router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const result = await query('SELECT * FROM products WHERE id = $1', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: { message: 'Product not found' },
      });
    }

    return res.json({
      success: true,
      data: result.rows[0],
    });
  })
);

// POST /api/products - Create new product
router.post(
  '/',
  asyncHandler(async (req, res) => {
    const { name, description, price, stock_quantity } = req.body;

    if (!name || !price) {
      return res.status(400).json({
        success: false,
        error: { message: 'Name and price are required' },
      });
    }

    const result = await query(
      'INSERT INTO products (name, description, price, stock_quantity) VALUES ($1, $2, $3, $4) RETURNING *',
      [name, description || null, price, stock_quantity || 0]
    );

    return res.status(201).json({
      success: true,
      data: result.rows[0],
    });
  })
);

// PUT /api/products/:id - Update product
router.put(
  '/:id',
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { name, description, price, stock_quantity } = req.body;

    const result = await query(
      'UPDATE products SET name = $1, description = $2, price = $3, stock_quantity = $4, updated_at = CURRENT_TIMESTAMP WHERE id = $5 RETURNING *',
      [name, description, price, stock_quantity, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: { message: 'Product not found' },
      });
    }

    return res.json({
      success: true,
      data: result.rows[0],
    });
  })
);

// DELETE /api/products/:id - Delete product
router.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    const result = await query(
      'DELETE FROM products WHERE id = $1 RETURNING *',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: { message: 'Product not found' },
      });
    }

    return res.json({
      success: true,
      message: 'Product deleted successfully',
    });
  })
);

export default router;
