jest.mock('../src/config/redis', () => {
  const { RedisMock } = require('./helpers/redisMock');
  return { __esModule: true, default: new RedisMock() };
});

process.env.DATABASE_URL = 'file:./test.db';

import { execSync } from 'child_process';
import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../src/utils/helpers';

const prisma = new PrismaClient();

// Fixed UUIDs for test data
export const TEST_ADMIN_ID = '00000000-0000-4000-a000-000000000001';
export const TEST_CUSTOMER_ID = '00000000-0000-4000-a000-000000000002';
export const TEST_PRODUCT_1_ID = '00000000-0000-4000-a000-000000000010';
export const TEST_PRODUCT_2_ID = '00000000-0000-4000-a000-000000000020';
export const TEST_PRODUCT_3_ID = '00000000-0000-4000-a000-000000000030';

beforeAll(async () => {
  // Reset the test database with a hardcoded safe command (no user input)
  execSync('npx prisma db push --force-reset --accept-data-loss', {
    env: { ...process.env, DATABASE_URL: 'file:./test.db' },
    stdio: 'pipe',
  });

  // Seed minimal test data
  const adminPassword = await hashPassword('Admin123!@#');
  const customerPassword = await hashPassword('password123');

  await prisma.customer.create({
    data: {
      id: TEST_ADMIN_ID,
      email: 'admin@test.com',
      name: 'Test Admin',
      password: adminPassword,
      role: 'admin',
      tier: 'gold',
    },
  });

  await prisma.customer.create({
    data: {
      id: TEST_CUSTOMER_ID,
      email: 'customer@test.com',
      name: 'Test Customer',
      password: customerPassword,
      role: 'customer',
      tier: 'bronze',
    },
  });

  await prisma.product.create({
    data: {
      id: TEST_PRODUCT_1_ID,
      name: 'Widget A',
      description: 'A standard widget',
      price: 2999,
      sku: 'WGT-001',
      category: 'widgets',
      stock: 50,
    },
  });

  await prisma.product.create({
    data: {
      id: TEST_PRODUCT_2_ID,
      name: 'Gadget B',
      description: 'A fancy gadget',
      price: 4999,
      sku: 'GDG-001',
      category: 'gadgets',
      stock: 25,
    },
  });

  await prisma.product.create({
    data: {
      id: TEST_PRODUCT_3_ID,
      name: 'Widget C',
      description: 'A premium widget',
      price: 7999,
      sku: 'WGT-002',
      category: 'widgets',
      stock: 10,
    },
  });

  await prisma.discountCode.create({
    data: {
      id: '00000000-0000-4000-a000-000000000100',
      code: 'SAVE10',
      description: '10% off',
      discountType: 'percentage',
      discountValue: 10,
      isActive: true,
    },
  });
}, 30000);

afterAll(async () => {
  await prisma.$disconnect();
});
