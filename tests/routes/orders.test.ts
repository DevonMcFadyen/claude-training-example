import request from 'supertest';
import app from '../../src/app';
import { getAdminToken, getCustomerToken } from '../helpers/auth';
import { TEST_PRODUCT_1_ID, TEST_PRODUCT_2_ID } from '../setup';

describe('Order Routes', () => {
  let orderId: string;

  describe('POST /api/orders', () => {
    it('creates order with single item (qty 1)', async () => {
      const token = getCustomerToken();
      const res = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${token}`)
        .send({
          items: [{ productId: TEST_PRODUCT_1_ID, quantity: 1 }],
        });
      expect(res.status).toBe(201);
      expect(res.body.data).toHaveProperty('id');
      expect(res.body.data).toHaveProperty('total');
      expect(res.body.data.items).toHaveLength(1);
      // With qty=1, total equals unitPrice (hides BUG 1)
      expect(res.body.data.total).toBe(2999);
      orderId = res.body.data.id;
    });

    it('returns 401 without auth', async () => {
      const res = await request(app)
        .post('/api/orders')
        .send({
          items: [{ productId: TEST_PRODUCT_1_ID, quantity: 1 }],
        });
      expect(res.status).toBe(401);
    });
  });

  describe('GET /api/orders/:id', () => {
    it('returns order with items', async () => {
      const token = getCustomerToken();
      const res = await request(app)
        .get(`/api/orders/${orderId}`)
        .set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(200);
      expect(res.body.data).toHaveProperty('id', orderId);
      expect(res.body.data).toHaveProperty('items');
      expect(res.body.data.items.length).toBeGreaterThan(0);
    });
  });

  describe('PATCH /api/orders/:id/status', () => {
    it('updates status (pending -> confirmed)', async () => {
      const token = getAdminToken();
      const res = await request(app)
        .patch(`/api/orders/${orderId}/status`)
        .set('Authorization', `Bearer ${token}`)
        .send({ status: 'confirmed' });
      expect(res.status).toBe(200);
      expect(res.body.data.status).toBe('confirmed');
    });

    it('rejects invalid transition', async () => {
      const token = getAdminToken();
      // Order is now confirmed, can't go back to pending
      const res = await request(app)
        .patch(`/api/orders/${orderId}/status`)
        .set('Authorization', `Bearer ${token}`)
        .send({ status: 'pending' });
      expect(res.status).toBe(400);
    });
  });

  describe('POST /api/orders/:id/cancel', () => {
    it('cancels pending order', async () => {
      // Create a new order to cancel (the previous one is confirmed)
      const token = getCustomerToken();
      const createRes = await request(app)
        .post('/api/orders')
        .set('Authorization', `Bearer ${token}`)
        .send({
          items: [{ productId: TEST_PRODUCT_2_ID, quantity: 1 }],
        });
      expect(createRes.status).toBe(201);
      const newOrderId = createRes.body.data.id;

      const res = await request(app)
        .post(`/api/orders/${newOrderId}/cancel`)
        .set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(200);
      expect(res.body.data.status).toBe('cancelled');
    });
  });
});
