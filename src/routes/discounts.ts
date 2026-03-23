import { Router, Request, Response, NextFunction } from 'express';
import * as discountService from '../services/discountService';
import { authenticate, requireAdmin } from '../middleware/auth';
import { createDiscountSchema, validateDiscountSchema } from '../utils/validation';

const router = Router();

// GET /api/discounts - admin only
router.get('/', authenticate, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const discounts = await discountService.getAllDiscounts();
    res.json({ data: discounts });
  } catch (err) {
    next(err);
  }
});

// POST /api/discounts - admin only
router.post('/', authenticate, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = createDiscountSchema.parse(req.body);
    const discount = await discountService.createDiscount(data);
    res.status(201).json({ data: discount });
  } catch (err) {
    next(err);
  }
});

// POST /api/discounts/validate - authenticated
router.post('/validate', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { code, orderTotal, customerTier } = validateDiscountSchema.parse(req.body);
    const result = await discountService.validateDiscount(code, orderTotal, customerTier);
    res.json({ data: result });
  } catch (err) {
    next(err);
  }
});

export default router;
