import prisma from '../config/database';
import { parsePaginationParams, buildPaginationMeta, hashPassword } from '../utils/helpers';

export async function getAllCustomers(page?: number, limit?: number) {
  const { skip, take, page: currentPage, limit: currentLimit } = parsePaginationParams(page, limit);

  const [customers, total] = await Promise.all([
    prisma.customer.findMany({
      where: {},
      skip,
      take,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        email: true,
        name: true,
        company: true,
        tier: true,
        phone: true,
        isActive: true,
        createdAt: true,
      },
    }),
    prisma.customer.count(),
  ]);

  return {
    data: customers,
    meta: buildPaginationMeta(total, currentPage, currentLimit),
  };
}

export async function getCustomerById(id: string) {
  return prisma.customer.findUnique({
    where: { id },
    select: {
      id: true,
      email: true,
      name: true,
      company: true,
      tier: true,
      phone: true,
      address: true,
      city: true,
      state: true,
      zipCode: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
    },
  });
}

export async function createCustomer(data: {
  email: string;
  name: string;
  company?: string;
  password: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  zipCode?: string;
}) {
  const hashedPassword = await hashPassword(data.password);
  return prisma.customer.create({
    data: {
      ...data,
      password: hashedPassword,
    },
    select: {
      id: true,
      email: true,
      name: true,
      company: true,
      tier: true,
      createdAt: true,
    },
  });
}

export async function updateCustomer(id: string, data: Record<string, any>) {
  return prisma.customer.update({
    where: { id },
    data,
    select: {
      id: true,
      email: true,
      name: true,
      company: true,
      tier: true,
      phone: true,
      isActive: true,
      updatedAt: true,
    },
  });
}
