# Example Generation Sessions

## Example 1: From explicit requirements

**User:** "Create a rule that our API routes must validate input with Zod"

**Agent actions:**
1. Check `.cursor/rules/` — no existing API rule
2. Confirm scope: file-specific (`app/api/**/*.ts`)
3. Write `.cursor/rules/api-validation.mdc` from API template
4. Report: created 1 rule, applies to `app/api/**/*.ts`

---

## Example 2: From conversation context

**Conversation history:** User corrected the agent three times to avoid `'use client'` on server components, and asked for Server Actions instead of API routes for mutations.

**Agent actions:**
1. Propose two rules:
   - `nextjs-server-components.mdc` (globs: `app/**/*.tsx`)
   - `nextjs-data-mutations.mdc` (globs: `app/**/*.tsx`)
2. Confirm scope with user if unclear
3. Draft rules capturing the enforced patterns with brief examples
4. Write files and summarize

---

## Example 3: From template + customization

**User:** "/generate-cursor-rules — TypeScript error handling rule for this project"

**Agent actions:**
1. Read existing rules and project code for error-handling patterns
2. Start from TypeScript template in [templates.md](templates.md)
3. Customize examples to match project logger/error types if they exist
4. Write `.cursor/rules/typescript-error-handling.mdc`

---

## Example 4: Splitting an oversized request

**User:** "Create one rule for all our coding standards"

**Agent actions:**
1. Explain one-concern-per-rule best practice
2. Propose splitting into focused rules (e.g. TypeScript, React, API, commits)
3. Create multiple `.mdc` files after user confirms
