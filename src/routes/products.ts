import { Router, Request, Response, NextFunction } from 'express';
import * as productService from '../services/productService';
import { authenticate, requireAdmin } from '../middleware/auth';
import { createProductSchema, updateProductSchema, paginationSchema } from '../utils/validation';
import { AppError } from '../middleware/errorHandler';

const router = Router();

// GET /api/products - public
router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page, limit } = paginationSchema.parse(req.query);
    const category = req.query.category as string | undefined;
    const search = req.query.search as string | undefined;
    const result = await productService.getAllProducts(page, limit, category, search);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

// GET /api/products/:id - public
router.get('/:id', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const product = await productService.getProductById(req.params.id as string);
    if (!product) {
      throw new AppError(404, 'Product not found');
    }
    res.json({ data: product });
  } catch (err) {
    next(err);
  }
});

// POST /api/products - admin only
router.post('/', authenticate, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = createProductSchema.parse(req.body);
    const product = await productService.createProduct(data);
    res.status(201).json({ data: product });
  } catch (err) {
    next(err);
  }
});

// PUT /api/products/:id - admin only
router.put('/:id', authenticate, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = updateProductSchema.parse(req.body);
    const product = await productService.updateProduct(req.params.id as string, data);
    res.json({ data: product });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/products/:id - admin only (soft delete)
router.delete('/:id', authenticate, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    await productService.deleteProduct(req.params.id as string);
    res.json({ data: { message: 'Product deleted' } });
  } catch (err) {
    next(err);
  }
});

export default router;
