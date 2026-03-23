import { Router, Request, Response, NextFunction } from 'express';
import * as orderService from '../services/orderService';
import { authenticate, requireAdmin } from '../middleware/auth';
import { createOrderSchema, updateOrderStatusSchema } from '../utils/validation';
import { AppError } from '../middleware/errorHandler';

const router = Router();

// GET /api/orders - admin sees all, customer sees own
router.get('/', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const customerId = req.user!.role === 'admin' ? undefined : req.user!.userId;
    const page = req.query.page ? Number(req.query.page) : undefined;
    const limit = req.query.limit ? Number(req.query.limit) : undefined;
    const result = await orderService.getAllOrders(page, limit, customerId);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

// GET /api/orders/:id - admin or order owner
router.get('/:id', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const order = await orderService.getOrderById(req.params.id as string);
    if (!order) {
      throw new AppError(404, 'Order not found');
    }
    if (req.user!.role !== 'admin' && order.customerId !== req.user!.userId) {
      throw new AppError(403, 'Access denied');
    }
    res.json({ data: order });
  } catch (err) {
    next(err);
  }
});

// POST /api/orders - authenticated
router.post('/', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { items, discountCode, notes } = createOrderSchema.parse(req.body);
    const order = await orderService.createOrder(req.user!.userId, items, discountCode, notes);
    res.status(201).json({ data: order });
  } catch (err) {
    next(err);
  }
});

// PATCH /api/orders/:id/status - admin only
router.patch('/:id/status', authenticate, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { status } = updateOrderStatusSchema.parse(req.body);
    const order = await orderService.updateOrderStatus(req.params.id as string, status);
    res.json({ data: order });
  } catch (err) {
    next(err);
  }
});

// POST /api/orders/:id/cancel - admin or owner
router.post('/:id/cancel', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const order = await orderService.getOrderById(req.params.id as string);
    if (!order) {
      throw new AppError(404, 'Order not found');
    }
    if (req.user!.role !== 'admin' && order.customerId !== req.user!.userId) {
      throw new AppError(403, 'Access denied');
    }
    const cancelled = await orderService.cancelOrder(req.params.id as string);
    res.json({ data: cancelled });
  } catch (err) {
    next(err);
  }
});

export default router;
