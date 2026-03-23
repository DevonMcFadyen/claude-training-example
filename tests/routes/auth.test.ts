import request from 'supertest';
import app from '../../src/app';
import { getCustomerToken } from '../helpers/auth';

describe('Auth Routes', () => {
  const uniqueEmail = () => `user-${Date.now()}-${Math.random().toString(36).slice(2)}@test.com`;

  describe('POST /api/auth/register', () => {
    it('creates account and returns token and customer data', async () => {
      const email = uniqueEmail();
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          email,
          name: 'New User',
          password: 'securePass123',
        });
      expect(res.status).toBe(201);
      expect(res.body.data).toHaveProperty('token');
      expect(res.body.data).toHaveProperty('customer');
      expect(res.body.data.customer.email).toBe(email);
    });

    it('rejects duplicate email', async () => {
      const email = uniqueEmail();
      // First registration
      await request(app)
        .post('/api/auth/register')
        .send({ email, name: 'First', password: 'securePass123' });

      // Duplicate
      const res = await request(app)
        .post('/api/auth/register')
        .send({ email, name: 'Second', password: 'securePass123' });
      expect(res.status).toBe(409);
      expect(res.body).toHaveProperty('error');
    });
  });

  describe('POST /api/auth/login', () => {
    let loginEmail: string;

    beforeAll(async () => {
      loginEmail = uniqueEmail();
      await request(app)
        .post('/api/auth/register')
        .send({ email: loginEmail, name: 'Login User', password: 'securePass123' });
    });

    it('returns token for valid credentials', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: loginEmail, password: 'securePass123' });
      expect(res.status).toBe(200);
      expect(res.body.data).toHaveProperty('token');
      expect(res.body.data).toHaveProperty('customer');
    });

    it('rejects wrong password', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: loginEmail, password: 'wrongPassword' });
      expect(res.status).toBe(401);
    });

    it('rejects non-existent email', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'nobody@nowhere.com', password: 'whatever' });
      expect(res.status).toBe(401);
    });
  });

  describe('GET /api/auth/profile', () => {
    it('returns profile with valid token', async () => {
      const token = getCustomerToken();
      const res = await request(app)
        .get('/api/auth/profile')
        .set('Authorization', `Bearer ${token}`);
      expect(res.status).toBe(200);
      expect(res.body.data).toHaveProperty('email', 'customer@test.com');
      expect(res.body.data).toHaveProperty('name');
    });

    it('returns 401 without token', async () => {
      const res = await request(app).get('/api/auth/profile');
      expect(res.status).toBe(401);
    });
  });
});
