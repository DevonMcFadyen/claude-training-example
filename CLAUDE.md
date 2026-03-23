# McFadyen Commerce API

## Quick Start
npm install && npm run seed && npm start

## Tech Stack
- **Runtime:** Node.js 20 with TypeScript
- **Framework:** Express 4
- **Database:** SQLite via Prisma ORM
- **Validation:** Zod schemas
- **Auth:** JWT (jsonwebtoken + bcryptjs)
- **Testing:** Jest + Supertest

## Project Structure
src/routes/      → Express route handlers (thin controllers)
src/services/    → Business logic layer (all domain logic lives here)
src/middleware/   → Auth, error handling, rate limiting
src/utils/       → Helpers, Zod validation schemas
src/config/      → Database client configuration
prisma/          → Schema definition and seed data
tests/           → Jest + Supertest test suites

## Key Commands
npm start              Start API server (port 3000)
npm test               Run test suite
npm run test:coverage  Run tests with coverage report
npm run seed           Seed database with sample data
npm run dev            Start with auto-reload
npx prisma studio     Browse database in browser

## Architecture
- **Route → Service → Prisma** — routes validate input and delegate to services. Services contain all business logic and throw AppError for handled errors.
- **Prices in cents** — all monetary values are integers (e.g., $49.99 = 4999 cents). This avoids floating-point issues.
- **Soft deletes** — products use isActive flag rather than actual deletion.
- **UUIDs** — all primary keys are UUIDs, not auto-increment.

## Conventions
- Error responses: `{ error: string, code?: string }`
- Success responses: `{ data: T }` or `{ data: T[], meta: { page, limit, total, totalPages } }`
- Routes export an Express Router, mounted in app.ts
- Zod schemas in utils/validation.ts validate all request bodies
- Services throw `AppError(statusCode, message)` for business rule violations

## Auth
- JWT Bearer tokens via Authorization header
- `authenticate` middleware verifies token and sets `req.user`
- `requireAdmin` middleware checks `req.user.role === 'admin'`
- Token payload: `{ userId, email, role }`

## Testing
- Tests use a separate SQLite test database
- Run `npm test` — all tests should pass
- Test helpers in tests/helpers/ for factories and auth tokens
- Supertest for HTTP-level route tests

## Important Patterns
1. **Order totals are calculated server-side** — never trust client-provided totals. The `calculateOrderTotal` function in helpers.ts computes from line items.
2. **Stock management is transactional** — order creation and cancellation use Prisma transactions to atomically update stock.
3. **Status transitions are validated** — orders follow a state machine (pending → confirmed → shipped → delivered, with cancellation allowed before delivery).
