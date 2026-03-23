import request from 'supertest';
import app from '../../src/app';
import { getAdminToken, getCustomerToken } from '../helpers/auth';
import { TEST_PRODUCT_1_ID } from '../setup';

describe('Product Routes', () => {
  describe('GET /api/products', () => {
    it('returns 200 with data and meta', async () => {
      const res = await request(app).get('/api/products');
      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('data');
      expect(res.body).toHaveProperty('meta');
      expect(Array.isArray(res.body.data)).toBe(true);
      expect(res.body.meta).toHaveProperty('total');
      expect(res.body.meta).toHaveProperty('page');
      expect(res.body.meta).toHaveProperty('limit');
      // NOTE: does NOT verify pagination offset correctness
    });

    it('filters by category', async () => {
      const res = await request(app).get('/api/products?category=widgets');
      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('data');
      expect(res.body).toHaveProperty('meta');
      // Verify the meta reports the correct total for the category
      expect(res.body.meta.total).toBeGreaterThanOrEqual(1);
      // Any returned items should be in the right category
      res.body.data.forEach((product: any) => {
        expect(product.category).toBe('widgets');
      });
    });
  });

  describe('GET /api/products/:id', () => {
    it('returns 200 for existing product', async () => {
      const res = await request(app).get(`/api/products/${TEST_PRODUCT_1_ID}`);
      expect(res.status).toBe(200);
      expect(res.body.data).toHaveProperty('id', TEST_PRODUCT_1_ID);
      expect(res.body.data).toHaveProperty('name', 'Widget A');
    });

    it('returns 404 for non-existent product', async () => {
      const res = await request(app).get('/api/products/00000000-0000-4000-a000-999999999999');
      expect(res.status).toBe(404);
      expect(res.body).toHaveProperty('error');
    });
  });

  describe('POST /api/products', () => {
    it('returns 201 with admin token', async () => {
      const token = getAdminToken();
      const res = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${token}`)
        .send({
          name: 'New Product',
          price: 1999,
          sku: `NEW-${Date.now()}`,
          category: 'test',
          stock: 10,
        });
      expect(res.status).toBe(201);
      expect(res.body.data).toHaveProperty('id');
      expect(res.body.data.name).toBe('New Product');
    });

    it('returns 401 without token', async () => {
      const res = await request(app)
        .post('/api/products')
        .send({
          name: 'Unauthorized Product',
          price: 999,
          sku: 'UNAUTH-001',
          category: 'test',
        });
      expect(res.status).toBe(401);
    });

    it('returns 403 with customer token', async () => {
      const token = getCustomerToken();
      const res = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${token}`)
        .send({
          name: 'Customer Product',
          price: 999,
          sku: 'CUST-001',
          category: 'test',
        });
      expect(res.status).toBe(403);
    });

    it('returns error with invalid data', async () => {
      const token = getAdminToken();
      const res = await request(app)
        .post('/api/products')
        .set('Authorization', `Bearer ${token}`)
        .send({
          // missing required fields: name, price, sku, category
        });
      // Zod validation errors come through the error handler
      expect(res.status).toBeGreaterThanOrEqual(400);
      expect(res.status).toBeLessThan(600);
    });
  });
});
