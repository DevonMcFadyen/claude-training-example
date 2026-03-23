import prisma from '../config/database';
import { calculateOrderTotal, parsePaginationParams, buildPaginationMeta, generateOrderNumber } from '../utils/helpers';
import { AppError } from '../middleware/errorHandler';

export async function getAllOrders(page?: number, limit?: number, customerId?: string) {
  const { skip, take, page: currentPage, limit: currentLimit } = parsePaginationParams(page, limit);

  const where: any = {};
  if (customerId) where.customerId = customerId;

  const [orders, total] = await Promise.all([
    prisma.order.findMany({ where, skip, take, orderBy: { createdAt: 'desc' } }),
    prisma.order.count({ where }),
  ]);

  // Fetch items for each order
  const ordersWithItems = await Promise.all(
    orders.map(async (order) => {
      const items = await prisma.orderItem.findMany({
        where: { orderId: order.id },
        include: { product: true },
      });
      return { ...order, items };
    })
  );

  return {
    data: ordersWithItems,
    meta: buildPaginationMeta(total, currentPage, currentLimit),
  };
}

export async function getOrderById(id: string) {
  return prisma.order.findUnique({
    where: { id },
    include: {
      items: {
        include: { product: true },
      },
      customer: {
        select: { id: true, name: true, email: true, company: true },
      },
    },
  });
}

export async function createOrder(
  customerId: string,
  items: Array<{ productId: string; quantity: number }>,
  discountCode?: string,
  notes?: string
) {
  // Verify all products exist and have stock
  const productIds = items.map(i => i.productId);
  const products = await prisma.product.findMany({
    where: { id: { in: productIds }, isActive: true },
  });

  if (products.length !== productIds.length) {
    throw new AppError(400, 'One or more products not found or inactive');
  }

  // Check stock
  for (const item of items) {
    const product = products.find(p => p.id === item.productId);
    if (!product || product.stock < item.quantity) {
      throw new AppError(400, `Insufficient stock for product: ${product?.name || item.productId}`);
    }
  }

  // Build line items with unit prices
  const lineItems = items.map(item => {
    const product = products.find(p => p.id === item.productId)!;
    return {
      productId: item.productId,
      quantity: item.quantity,
      unitPrice: product.price,
    };
  });

  // Calculate total
  const total = calculateOrderTotal(lineItems);

  // Create order with items in a transaction
  const order = await prisma.$transaction(async (tx) => {
    const newOrder = await tx.order.create({
      data: {
        customerId,
        total,
        discountCode,
        notes,
        items: {
          create: lineItems,
        },
      },
      include: {
        items: { include: { product: true } },
      },
    });

    // Decrement stock
    for (const item of items) {
      await tx.product.update({
        where: { id: item.productId },
        data: { stock: { decrement: item.quantity } },
      });
    }

    return newOrder;
  });

  return order;
}

export async function updateOrderStatus(id: string, status: string) {
  const order = await prisma.order.findUnique({ where: { id } });
  if (!order) {
    throw new AppError(404, 'Order not found');
  }

  // Basic status transition validation
  const validTransitions: Record<string, string[]> = {
    pending: ['confirmed', 'cancelled'],
    confirmed: ['shipped', 'cancelled'],
    shipped: ['delivered'],
    delivered: [],
    cancelled: [],
  };

  if (!validTransitions[order.status]?.includes(status)) {
    throw new AppError(400, `Cannot transition from ${order.status} to ${status}`);
  }

  return prisma.order.update({
    where: { id },
    data: { status },
    include: {
      items: { include: { product: true } },
    },
  });
}

export async function cancelOrder(id: string) {
  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: true },
  });

  if (!order) {
    throw new AppError(404, 'Order not found');
  }

  if (order.status === 'delivered') {
    throw new AppError(400, 'Cannot cancel a delivered order');
  }

  if (order.status === 'cancelled') {
    throw new AppError(400, 'Order is already cancelled');
  }

  // Restore stock and cancel
  return prisma.$transaction(async (tx) => {
    for (const item of order.items) {
      await tx.product.update({
        where: { id: item.productId },
        data: { stock: { increment: item.quantity } },
      });
    }

    return tx.order.update({
      where: { id },
      data: { status: 'cancelled' },
      include: {
        items: { include: { product: true } },
      },
    });
  });
}
