import prisma from '../config/database';
import { AppError } from '../middleware/errorHandler';

export async function getAllDiscounts() {
  return prisma.discountCode.findMany({
    orderBy: { createdAt: 'desc' },
  });
}

export async function getDiscountByCode(code: string) {
  return prisma.discountCode.findUnique({
    where: { code: code.toUpperCase() },
  });
}

export async function createDiscount(data: {
  code: string;
  description?: string;
  discountType: string;
  discountValue: number;
  minOrderTotal?: number;
  tierRestriction?: string;
  maxUses?: number;
  expiresAt?: string;
}) {
  return prisma.discountCode.create({
    data: {
      ...data,
      code: data.code.toUpperCase(),
      expiresAt: data.expiresAt ? new Date(data.expiresAt) : null,
    },
  });
}

export async function validateDiscount(code: string, orderTotal: number, customerTier?: string) {
  const discount = await prisma.discountCode.findUnique({
    where: { code: code.toUpperCase() },
  });

  if (!discount) {
    throw new AppError(404, 'Discount code not found');
  }

  if (!discount.isActive) {
    throw new AppError(400, 'Discount code is inactive');
  }

  if (discount.expiresAt && discount.expiresAt < new Date()) {
    throw new AppError(400, 'Discount code has expired');
  }

  if (discount.maxUses && discount.currentUses >= discount.maxUses) {
    throw new AppError(400, 'Discount code has reached maximum uses');
  }

  if (discount.minOrderTotal && orderTotal < discount.minOrderTotal) {
    throw new AppError(400, `Order total must be at least ${discount.minOrderTotal} cents to use this code`);
  }

  if (discount.tierRestriction && customerTier !== discount.tierRestriction) {
    throw new AppError(400, `This discount is only available for ${discount.tierRestriction} tier customers`);
  }

  return {
    valid: true,
    discount: {
      code: discount.code,
      type: discount.discountType,
      value: discount.discountValue,
      description: discount.description,
    },
  };
}

export async function applyDiscount(code: string) {
  return prisma.discountCode.update({
    where: { code: code.toUpperCase() },
    data: { currentUses: { increment: 1 } },
  });
}
