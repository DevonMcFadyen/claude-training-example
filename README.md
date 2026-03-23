# McFadyen Commerce API

A simplified B2B order management API built for the AI-Accelerated Development Training. This is a training exercise — bugs and issues are intentional.

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Set up and seed the database
npm run seed

# 3. Start the server
npm start
```

The API will be available at `http://localhost:3000`.

## API Endpoints

### Auth

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/auth/register` | No | Register a new customer account |
| POST | `/api/auth/login` | No | Log in and receive a JWT token |
| GET | `/api/auth/profile` | Yes | Get the authenticated user's profile |

### Products

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/products` | No | List all products (paginated) |
| GET | `/api/products/:id` | No | Get a single product by ID |
| POST | `/api/products` | Admin | Create a new product |
| PUT | `/api/products/:id` | Admin | Update an existing product |
| DELETE | `/api/products/:id` | Admin | Soft-delete a product (sets isActive=false) |

### Customers

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/customers` | Admin | List all customers (paginated) |
| GET | `/api/customers/:id` | Yes | Get a single customer by ID |
| POST | `/api/customers` | No | Create a new customer |
| PUT | `/api/customers/:id` | Yes | Update a customer |

### Orders

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/orders` | Yes | List orders (own orders, or all for admin) |
| GET | `/api/orders/:id` | Yes | Get a single order with line items |
| POST | `/api/orders` | Yes | Create a new order |
| PATCH | `/api/orders/:id/status` | Admin | Update order status |
| POST | `/api/orders/:id/cancel` | Yes | Cancel an order |

### Discounts

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/discounts` | Admin | List all discount codes |
| POST | `/api/discounts` | Admin | Create a new discount code |
| POST | `/api/discounts/validate` | Yes | Validate a discount code |

### Health

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/health` | No | Health check |

## Running Tests

```bash
# Run the test suite
npm test

# Run tests with coverage report
npm run test:coverage
```

## Project Structure

```
src/
  routes/       Express route handlers
  services/     Business logic layer
  middleware/    Auth, error handling, rate limiting
  utils/        Helpers, Zod validation schemas
  config/       Database client configuration
prisma/
  schema.prisma Database schema definition
  seed.ts       Seed data script
tests/          Jest + Supertest test suites
```

## Seed Data

Running `npm run seed` populates the database with:

- **18 products** across categories: industrial, office, safety, and tools (prices range from $34.99 to $2,499.00)
- **8 customers** including 1 admin (`admin@mcfadyen.com`) and 7 customers across bronze, silver, and gold tiers (1 inactive)
- **12 orders** in various statuses: pending, confirmed, shipped, delivered, and cancelled
- **4 discount codes**: `WELCOME10` (10% off), `BULK50` ($50 off orders over $500), `LOYALTY20` (20% off for gold tier), and `EXPIRED2024` (expired)

All seeded customer passwords are `password123`.

## Note

This project contains intentional bugs, performance issues, and code quality concerns designed as training exercises. If something looks wrong, it probably is — that's by design.
