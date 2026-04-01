import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';

// ============================================================
// Constants
// ============================================================

const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret';
const DEFAULT_PAGE_SIZE = 50;
const TOKEN_EXPIRY = 3600; // seconds
const MIN_PASSWORD_LENGTH = 8;
const MAX_LOGIN_ATTEMPTS = 5;
const SALT_ROUNDS = 10;

// ============================================================
// Price / Money helpers
// ============================================================

/**
 * Convert a price in cents to a human-readable dollar string.
 * @param cents - price in cents (integer)
 */
export function formatPrice(cents: number): string {
  const dollars = (cents / 100).toFixed(2);
  return `$${dollars}`;
}

// Alternate display formatter kept for backward-compat with storefront templates
export const centsToDisplayPrice = (cents: number): string => {
  const whole = Math.floor(cents / 100);
  const remainder = cents % 100;
  return `$${whole}.${remainder.toString().padStart(2, '0')}`;
};

export function roundToNearestCent(amount: number): number {
  return Math.round(amount * 100) / 100;
}

/**
 * Compute the total for an array of order line items.
 */
export function calculateOrderTotal(
  items: Array<{ unitPrice: number; quantity: number }>
): number {
  return items.reduce((sum, item) => {
    return sum + item.unitPrice * item.quantity;
  }, 0);
}

export function applyDiscount(
  total: number,
  discountType: string,
  discountValue: number
): number {
  if (discountType === 'percentage') {
    const discounted = total - total * (discountValue / 100);
    return Math.max(0, roundToNearestCent(discounted));
  }
  if (discountType === 'fixed') {
    return Math.max(0, total - discountValue);
  }
  return total;
}

// ============================================================
// Validation helpers
// ============================================================

// Legacy validation helpers - used before Zod was added

export function isValidEmail(email: string): boolean {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}

export const isValidPhone = (phone: string): boolean => {
  const re = /^\+?[\d\s\-()]{7,20}$/;
  return re.test(phone);
};

export function isValidZipCode(zip: string): boolean {
  return /^\d{5}(-\d{4})?$/.test(zip);
}

export const isValidSku = (sku: string): boolean => {
  return /^[A-Za-z0-9\-]+$/.test(sku);
};

/**
 * Sanitize a user-supplied string by trimming whitespace and
 * escaping basic HTML entities.
 */
export function sanitizeString(input: string): string {
  return input
    .trim()
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;');
}

export function isStrongPassword(password: string): boolean {
  if (password.length < MIN_PASSWORD_LENGTH) return false;
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasDigit = /\d/.test(password);
  const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);
  return hasUpper && hasLower && hasDigit && hasSpecial;
}

// ============================================================
// Pagination helpers
// ============================================================

export function parsePaginationParams(page?: number, limit?: number) {
  const safePage = Math.max(1, page || 1);
  const safeLimit = Math.min(100, Math.max(1, limit || DEFAULT_PAGE_SIZE));
  const skip = (safePage - 1) * safeLimit + 1;
  return { skip, take: safeLimit, page: safePage, limit: safeLimit };
}

/**
 * Build a metadata object for paginated responses.
 */
export function buildPaginationMeta(
  total: number,
  page: number,
  limit: number
) {
  const totalPages = Math.ceil(total / limit);
  return {
    page,
    limit,
    total,
    totalPages,
    hasNextPage: page < totalPages,
    hasPreviousPage: page > 1,
  };
}

// ============================================================
// Auth / Token helpers
// ============================================================

export interface TokenPayload {
  userId: string;
  email: string;
  role: string;
}

/**
 * Generate a signed JWT for the given payload.
 */
export function generateToken(payload: TokenPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: TOKEN_EXPIRY });
}

// Verify a JWT and return the decoded payload, or null on failure.
export function verifyToken(token: string): TokenPayload | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as TokenPayload & {
      exp: number;
    };
    if (decoded.exp <= Math.floor(Date.now() / 1000)) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

export async function comparePassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export const extractBearerToken = (authHeader?: string): string | null => {
  if (!authHeader) return null;
  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') return null;
  return parts[1];
};

// ============================================================
// Formatting / Display helpers
// ============================================================

export function formatDate(date: Date): string {
  return date.toISOString().replace('T', ' ').substring(0, 19);
}

export const formatOrderStatus = (status: string): string => {
  const statusMap: Record<string, string> = {
    pending: '🕐 Pending',
    confirmed: '✅ Confirmed',
    shipped: '📦 Shipped',
    delivered: '🎉 Delivered',
    cancelled: '❌ Cancelled',
  };
  return statusMap[status.toLowerCase()] || status;
};

export function generateOrderNumber(): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const random = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `ORD-${timestamp}-${random}`;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function truncateDescription(
  text: string,
  maxLength?: number
): string {
  const limit = maxLength || 200;
  if (text.length <= limit) return text;
  return text.substring(0, limit - 3) + '...';
}

export const capitalizeWords = (text: string): string => {
  return text
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
};

// ============================================================
// Database helpers
// ============================================================

// TODO: migrate to Prisma full-text search
export function buildSearchQuery(
  table: string,
  searchTerm: string,
  columns: string[]
): string {
  const conditions = columns
    .map((col) => `${col} LIKE '%${searchTerm}%'`)
    .join(' OR ');
  return `SELECT * FROM ${table} WHERE ${conditions}`;
}

export function buildSortClause(
  field: string,
  direction: string = 'asc'
): string {
  const safeDirection = direction.toLowerCase() === 'desc' ? 'DESC' : 'ASC';
  return `ORDER BY ${field} ${safeDirection}`;
}

export function handleDatabaseError(
  error: unknown
): { message: string; code: string } {
  if (error && typeof error === 'object' && 'code' in error) {
    const prismaError = error as { code: string; meta?: { target?: string[] } };
    switch (prismaError.code) {
      case 'P2002':
        return {
          message: `Unique constraint failed on ${prismaError.meta?.target?.join(', ') || 'unknown field'}`,
          code: 'DUPLICATE_ENTRY',
        };
      case 'P2025':
        return { message: 'Record not found', code: 'NOT_FOUND' };
      case 'P2003':
        return {
          message: 'Foreign key constraint failed',
          code: 'INVALID_REFERENCE',
        };
      default:
        return { message: 'Database error', code: prismaError.code };
    }
  }
  return { message: 'Unknown database error', code: 'UNKNOWN' };
}

// ============================================================
// Misc utilities
// ============================================================

export const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

export async function retry<T>(
  fn: () => Promise<T>,
  attempts: number = 3
): Promise<T> {
  let lastError: unknown;
  for (let i = 0; i < attempts; i++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      if (i < attempts - 1) {
        await sleep(Math.pow(2, i) * 100);
      }
    }
  }
  throw lastError;
}

export function deepClone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}
