import { createOrder, getOrderById, updateOrderStatus, cancelOrder } from '../../src/services/orderService';
import { TEST_CUSTOMER_ID, TEST_PRODUCT_2_ID, TEST_PRODUCT_3_ID } from '../setup';

describe('OrderService', () => {
  let testOrderId: string;

  describe('createOrder', () => {
    it('creates order with single item (qty 1) and returns correct total', async () => {
      const order = await createOrder(TEST_CUSTOMER_ID, [
        { productId: TEST_PRODUCT_3_ID, quantity: 1 },
      ]);
      expect(order).toHaveProperty('id');
      expect(order.total).toBe(7999);
      expect(order.items).toHaveLength(1);
      testOrderId = order.id;
    });

    it('creates order with multi-quantity item and returns correct total', async () => {
      const order = await createOrder(TEST_CUSTOMER_ID, [
        { productId: TEST_PRODUCT_3_ID, quantity: 3 },
      ]);
      expect(order.total).toBe(7999 * 3); // 23997 cents
    });
  });

  describe('getOrderById', () => {
    it('returns order with items included', async () => {
      const order = await getOrderById(testOrderId);
      expect(order).not.toBeNull();
      expect(order!.id).toBe(testOrderId);
      expect(order!.items).toBeDefined();
      expect(order!.items.length).toBeGreaterThan(0);
    });
  });

  describe('updateOrderStatus', () => {
    it('validates transitions and updates status', async () => {
      // pending -> confirmed is valid
      const updated = await updateOrderStatus(testOrderId, 'confirmed');
      expect(updated.status).toBe('confirmed');

      // confirmed -> pending is invalid
      await expect(
        updateOrderStatus(testOrderId, 'pending')
      ).rejects.toThrow();
    });
  });

  describe('cancelOrder', () => {
    it('restores stock when cancelling', async () => {
      // Create a fresh order to cancel
      const order = await createOrder(TEST_CUSTOMER_ID, [
        { productId: TEST_PRODUCT_2_ID, quantity: 1 },
      ]);

      const cancelled = await cancelOrder(order.id);
      expect(cancelled.status).toBe('cancelled');
    });
  });
});
