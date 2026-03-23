import { Router, Request, Response, NextFunction } from 'express';
import * as authService from '../services/authService';
import { authenticate } from '../middleware/auth';
import { createCustomerSchema, loginSchema } from '../utils/validation';

const router = Router();

// POST /api/auth/register - public
router.post('/register', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = createCustomerSchema.parse(req.body);
    const result = await authService.register(data);
    res.status(201).json({ data: result });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/login - public
router.post('/login', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = loginSchema.parse(req.body);
    const result = await authService.login(email, password);
    res.json({ data: result });
  } catch (err) {
    next(err);
  }
});

// GET /api/auth/profile - authenticated
router.get('/profile', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const profile = await authService.getProfile(req.user!.userId);
    res.json({ data: profile });
  } catch (err) {
    next(err);
  }
});

export default router;
