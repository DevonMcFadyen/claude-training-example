---
name: commit
description: Create conventional commits with scope, verify tests pass and no secrets staged
---

# Commit

Create a well-formatted conventional commit for staged changes.

## Steps

1. **Check staged changes:** Run `git diff --cached --stat` to see what's staged. If nothing is staged, inform the user.

2. **Pre-commit checks:**
   - Run `npm test` — do not commit if tests fail
   - Check for staged secrets: `git diff --cached` and look for API keys, passwords, .env files, JWT secrets
   - Check for `console.log` statements in production code (not test files)

3. **Determine commit type from the diff:**
   - `feat` — new functionality
   - `fix` — bug fix
   - `refactor` — code restructuring without behavior change
   - `test` — adding or updating tests
   - `docs` — documentation changes
   - `chore` — maintenance, dependencies, config
   - `style` — formatting, whitespace

4. **Determine scope** from the primary files changed:
   - Routes/services: use the domain (e.g., `orders`, `products`, `auth`)
   - Middleware: `middleware`
   - Utils: `utils`
   - Config/setup: `config`
   - Tests: `test`

5. **Format:** `type(scope): concise description in imperative mood`
   - Keep under 72 characters
   - Use imperative mood ("add", "fix", "update", not "added", "fixes")
   - Reference issue numbers if applicable: `fix(orders): correct total calculation (#123)`

6. **Create the commit** using `git commit -m "message"`

## Examples
- `feat(orders): add discount code application to order creation`
- `fix(orders): correct total calculation to include quantity`
- `refactor(utils): extract pagination helpers from helpers.ts`
- `test(orders): add edge case coverage for multi-item orders`
- `chore(deps): update prisma to v5.22`
