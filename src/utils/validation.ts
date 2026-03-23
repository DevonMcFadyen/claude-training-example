import { z } from 'zod';

export const paginationSchema = z.object({
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(100).optional(),
});

export const createProductSchema = z.object({
  name: z.string().min(1).max(200),
  description: z.string().max(1000).optional(),
  price: z.number().int().positive(), // cents
  sku: z.string().min(1).max(50),
  category: z.string().min(1).max(100),
  stock: z.number().int().min(0).optional().default(0),
});

export const updateProductSchema = createProductSchema.partial();

export const createCustomerSchema = z.object({
  email: z.string().email(),
  name: z.string().min(1).max(200),
  company: z.string().max(200).optional(),
  password: z.string().min(8).max(100),
  phone: z.string().max(20).optional(),
  address: z.string().max(500).optional(),
  city: z.string().max(100).optional(),
  state: z.string().max(100).optional(),
  zipCode: z.string().max(20).optional(),
});

export const updateCustomerSchema = createCustomerSchema
  .omit({ password: true, email: true })
  .partial();

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const createOrderSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.number().int().positive(),
      })
    )
    .min(1),
  discountCode: z.string().optional(),
  notes: z.string().max(500).optional(),
});

export const updateOrderStatusSchema = z.object({
  status: z.enum([
    'pending',
    'confirmed',
    'shipped',
    'delivered',
    'cancelled',
  ]),
});

export const createDiscountSchema = z.object({
  code: z.string().min(1).max(50),
  description: z.string().max(200).optional(),
  discountType: z.enum(['percentage', 'fixed']),
  discountValue: z.number().int().positive(),
  minOrderTotal: z.number().int().min(0).optional(),
  tierRestriction: z.string().optional(),
  maxUses: z.number().int().positive().optional(),
  expiresAt: z.string().datetime().optional(),
});

export const validateDiscountSchema = z.object({
  code: z.string().min(1),
  orderTotal: z.number().int().positive(),
  customerTier: z.string().optional(),
});
