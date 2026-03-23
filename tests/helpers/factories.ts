import prisma from '../../src/config/database';
import { hashPassword } from '../../src/utils/helpers';

export async function createTestProduct(overrides = {}) {
  return prisma.product.create({
    data: {
      name: 'Test Product',
      price: 9999,
      sku: `SKU-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      category: 'test',
      stock: 100,
      ...overrides,
    },
  });
}

export async function createTestCustomer(overrides = {}) {
  const password = await hashPassword('password123');
  return prisma.customer.create({
    data: {
      email: `test-${Date.now()}-${Math.random().toString(36).slice(2)}@test.com`,
      name: 'Test Customer',
      password,
      ...overrides,
    },
  });
}
