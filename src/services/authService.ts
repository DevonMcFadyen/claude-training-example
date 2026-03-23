import prisma from '../config/database';
import { hashPassword, comparePassword, generateToken } from '../utils/helpers';
import { AppError } from '../middleware/errorHandler';

export async function register(data: {
  email: string;
  name: string;
  company?: string;
  password: string;
  phone?: string;
}) {
  const existing = await prisma.customer.findUnique({
    where: { email: data.email },
  });

  if (existing) {
    throw new AppError(409, 'Email already registered');
  }

  const hashedPassword = await hashPassword(data.password);

  const customer = await prisma.customer.create({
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
      role: true,
      createdAt: true,
    },
  });

  const token = generateToken({
    userId: customer.id,
    email: customer.email,
    role: customer.role,
  });

  return { customer, token };
}

export async function login(email: string, password: string) {
  const customer = await prisma.customer.findUnique({
    where: { email },
  });

  if (!customer) {
    throw new AppError(401, 'Invalid email or password');
  }

  if (!customer.isActive) {
    throw new AppError(401, 'Account is inactive');
  }

  const valid = await comparePassword(password, customer.password);
  if (!valid) {
    throw new AppError(401, 'Invalid email or password');
  }

  const token = generateToken({
    userId: customer.id,
    email: customer.email,
    role: customer.role,
  });

  return {
    customer: {
      id: customer.id,
      email: customer.email,
      name: customer.name,
      company: customer.company,
      tier: customer.tier,
      role: customer.role,
    },
    token,
  };
}

export async function getProfile(userId: string) {
  const customer = await prisma.customer.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      name: true,
      company: true,
      tier: true,
      role: true,
      phone: true,
      address: true,
      city: true,
      state: true,
      zipCode: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  if (!customer) {
    throw new AppError(404, 'User not found');
  }

  return customer;
}
