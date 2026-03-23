import prisma from '../config/database';
import { parsePaginationParams, buildPaginationMeta } from '../utils/helpers';

export async function getAllProducts(
  page?: number,
  limit?: number,
  category?: string,
  search?: string
) {
  const { skip, take, page: currentPage, limit: currentLimit } = parsePaginationParams(page, limit);

  const where: any = { isActive: true };
  if (category) where.category = category;
  if (search) {
    where.OR = [
      { name: { contains: search } },
      { description: { contains: search } },
    ];
  }

  const [products, total] = await Promise.all([
    prisma.product.findMany({ where, skip, take, orderBy: { createdAt: 'desc' } }),
    prisma.product.count({ where }),
  ]);

  return {
    data: products,
    meta: buildPaginationMeta(total, currentPage, currentLimit),
  };
}

export async function getProductById(id: string) {
  return prisma.product.findUnique({ where: { id } });
}

export async function createProduct(data: {
  name: string;
  description?: string;
  price: number;
  sku: string;
  category: string;
  stock?: number;
}) {
  return prisma.product.create({ data });
}

export async function updateProduct(id: string, data: Record<string, any>) {
  return prisma.product.update({ where: { id }, data });
}

export async function deleteProduct(id: string) {
  return prisma.product.update({
    where: { id },
    data: { isActive: false },
  });
}
