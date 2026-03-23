import { generateToken } from '../../src/utils/helpers';
import { TEST_ADMIN_ID, TEST_CUSTOMER_ID } from '../setup';

export function getAdminToken() {
  return generateToken({ userId: TEST_ADMIN_ID, email: 'admin@test.com', role: 'admin' });
}

export function getCustomerToken(userId = TEST_CUSTOMER_ID) {
  return generateToken({ userId, email: 'customer@test.com', role: 'customer' });
}
