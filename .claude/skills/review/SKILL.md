---
name: review
description: Code review with McFadyen quality standards - checks security, performance, patterns, and test coverage using red/yellow/green severity levels
---

# Code Review

Review the specified code (or recent changes via `git diff`) against these quality dimensions. Report findings using severity levels:

## Severity Levels
- 🔴 **RED — Must Fix:** Security vulnerabilities, data loss risks, broken functionality
- 🟡 **YELLOW — Should Fix:** Performance issues, inconsistent patterns, missing validation, poor error handling
- 🟢 **GREEN — Consider:** Code style, minor refactoring opportunities, documentation gaps

## Review Checklist

### Security
- [ ] No SQL injection (parameterized queries only, no string concatenation)
- [ ] Auth required on all mutation endpoints
- [ ] Rate limiting on sensitive endpoints (login, register)
- [ ] No secrets or credentials in code
- [ ] Error responses don't leak internal details (stack traces, DB schema)
- [ ] Input validation on all user-provided data

### Performance
- [ ] No N+1 queries (use Prisma `include` for related data)
- [ ] Pagination on all list endpoints with sensible defaults
- [ ] Only select needed fields (avoid `SELECT *` patterns)
- [ ] Database indexes on frequently queried fields

### Patterns & Consistency
- [ ] Business logic in services, not routes
- [ ] Consistent error handling (AppError + errorHandler middleware)
- [ ] Zod validation on all request bodies
- [ ] Consistent response format ({ data } or { data, meta })

### Testing
- [ ] New functionality has corresponding tests
- [ ] Edge cases covered (empty input, boundary values, error paths)
- [ ] Tests are independent and don't rely on execution order

## Output Format

Start with a one-line summary, then group findings by severity:

### 🔴 Red (Must Fix)
[findings or "None"]

### 🟡 Yellow (Should Fix)
[findings or "None"]

### 🟢 Green (Consider)
[findings or "None"]

### Summary
X red / Y yellow / Z green findings. [One sentence recommendation.]
