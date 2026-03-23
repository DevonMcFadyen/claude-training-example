import express from 'express';
import cors from 'cors';
import productRoutes from './routes/products';
import customerRoutes from './routes/customers';
import orderRoutes from './routes/orders';
import discountRoutes from './routes/discounts';
import authRoutes from './routes/auth';
import { errorHandler } from './middleware/errorHandler';
import { createRateLimiter } from './middleware/rateLimiter';

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Rate limiting - applied to some routes but NOT auth (intentional gap)
const apiLimiter = createRateLimiter(100, 60000);

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Routes
app.use('/api/products', apiLimiter, productRoutes);
app.use('/api/customers', apiLimiter, customerRoutes);
app.use('/api/orders', apiLimiter, orderRoutes);
app.use('/api/discounts', apiLimiter, discountRoutes);
app.use('/api/auth', authRoutes); // No rate limiter!

// Error handler (must be last)
app.use(errorHandler);

export default app;
