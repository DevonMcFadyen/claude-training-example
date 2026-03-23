import prisma from '../config/database';
import { AppError } from '../middleware/errorHandler';

export async function checkStock(productId: string, quantity: number) {
  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: { id: true, name: true, stock: true, isActive: true },
  });

  if (!product || !product.isActive) {
    throw new AppError(404, 'Product not found');
  }

  return {
    available: product.stock >= quantity,
    currentStock: product.stock,
    requested: quantity,
    product: { id: product.id, name: product.name },
  };
}

export async function reserveStock(productId: string, quantity: number) {
  const product = await prisma.product.findUnique({
    where: { id: productId },
  });

  if (!product || !product.isActive) {
    throw new AppError(404, 'Product not found');
  }

  if (product.stock < quantity) {
    throw new AppError(400, `Insufficient stock. Available: ${product.stock}, Requested: ${quantity}`);
  }

  return prisma.product.update({
    where: { id: productId },
    data: { stock: { decrement: quantity } },
    select: { id: true, name: true, stock: true },
  });
}

export async function releaseStock(productId: string, quantity: number) {
  return prisma.product.update({
    where: { id: productId },
    data: { stock: { increment: quantity } },
    select: { id: true, name: true, stock: true },
  });
}
