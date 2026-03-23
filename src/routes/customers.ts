import { Router, Request, Response, NextFunction } from 'express';
import * as customerService from '../services/customerService';
import { authenticate, requireAdmin } from '../middleware/auth';
import { createCustomerSchema, updateCustomerSchema, paginationSchema } from '../utils/validation';

const router = Router();

// GET /api/customers - admin only
router.get('/', authenticate, requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { page, limit } = paginationSchema.parse(req.query);
    const result = await customerService.getAllCustomers(page, limit);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

// GET /api/customers/:id - admin or self
router.get('/:id', authenticate, async (req: Request, res: Response) => {
  // INCONSISTENCY: inline error handling instead of next(err)
  try {
    if (req.user!.role !== 'admin' && req.user!.userId !== req.params.id as string) {
      res.status(403).json({ error: 'Access denied' });
      return;
    }
    const customer = await customerService.getCustomerById(req.params.id as string);
    if (!customer) {
      res.status(404).json({ error: 'Customer not found' });
      return;
    }
    res.json({ data: customer });
  } catch (err: any) {
    res.status(500).json({ error: err.message || 'Internal server error' });
  }
});

// POST /api/customers - public (registration alternative)
router.post('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = createCustomerSchema.parse(req.body);
    const customer = await customerService.createCustomer(data);
    res.status(201).json({ data: customer });
  } catch (err) {
    next(err);
  }
});

// PUT /api/customers/:id - admin or self
router.put('/:id', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (req.user!.role !== 'admin' && req.user!.userId !== req.params.id as string) {
      res.status(403).json({ error: 'Access denied' });
      return;
    }
    const data = updateCustomerSchema.parse(req.body);
    const customer = await customerService.updateCustomer(req.params.id as string, data);
    res.json({ data: customer });
  } catch (err) {
    next(err);
  }
});

export default router;
