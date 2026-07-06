# Rule Templates

Copy and customize. Replace bracketed placeholders.

## TypeScript Standards

```markdown
---
description: TypeScript coding standards
globs: **/*.ts
alwaysApply: false
---

# Error Handling

\`\`\`typescript
// ❌ BAD
try {
  await fetchData();
} catch (e) {}

// ✅ GOOD
try {
  await fetchData();
} catch (e) {
  logger.error('Failed to fetch', { error: e });
  throw new DataFetchError('Unable to retrieve data', { cause: e });
}
\`\`\`
```

## React / Next.js Components

```markdown
---
description: React component patterns
globs: **/*.tsx
alwaysApply: false
---

# Component Patterns

- Use functional components
- Add `'use client'` only when interactivity is required
- Extract custom hooks for reusable logic
- Colocate related files (component, test, styles)
```

## API Routes

```markdown
---
description: API route conventions
globs: app/api/**/*.ts
alwaysApply: false
---

# API Routes

- Validate input with a schema (e.g. Zod) before processing
- Return consistent error shapes: `{ error: string, code?: string }`
- Use appropriate HTTP status codes
- Never expose internal error details in production responses
```

## Testing

```markdown
---
description: Testing conventions
globs: **/*.{test,spec}.{ts,tsx}
alwaysApply: false
---

# Testing

- Test behavior, not implementation details
- Use descriptive test names: `it('returns 404 when resource is missing')`
- Prefer integration tests for API routes; unit tests for pure logic
- Mock external services, not internal modules unless necessary
```

## Git / Commits

```markdown
---
description: Commit message conventions
alwaysApply: true
---

# Commits

- Format: `type(scope): summary` (e.g. `fix(auth): handle expired tokens`)
- Summary is imperative, under 72 chars
- Body explains why, not what — the diff shows what
- Types: feat, fix, refactor, test, docs, chore
```

## Security

```markdown
---
description: Security practices
alwaysApply: true
---

# Security

- Never commit secrets (.env, API keys, credentials)
- Sanitize user input before database queries
- Use parameterized queries; never string-concatenate SQL
- Validate and encode output to prevent XSS
```

## Project-Wide Standards

```markdown
---
description: [Project name] core coding standards
alwaysApply: true
---

# Core Standards

- [Standard 1]
- [Standard 2]
- [Standard 3]
```
