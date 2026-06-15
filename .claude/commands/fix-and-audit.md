Apply a small scoped fix from the previous audit, then verify it with a focused audit.

Use this only when the previous audit found a small, clearly defined fix.

Workflow:
1. Read the most recent audit finding from the current chat context.
2. Identify the exact file(s) and exact change requested.
3. If the fix touches only docs, comments, copy, class names, or a small local code change, proceed.
4. If the fix touches API routes, auth/RLS/security, schema/migrations, generated types, Supabase Storage, service role/admin client, or broad refactors, stop and ask before editing.
5. Apply only the requested fix.
6. Do not build the next step.
7. Do not make unrelated improvements.
8. Do not re-audit the whole step.

Validation:
- If code changed: run npm run lint and npm run build.
- If docs-only changed: lint/build may be skipped, but say explicitly why.
- If unsure whether validation is needed, run lint/build.

Focused audit:
1. Confirm the original finding is fixed.
2. Confirm no unrelated files changed.
3. Confirm no new lint/build issues if validation ran.
4. Confirm whether it is safe to proceed.

Answer with:
- Fix applied
- Files changed
- Validation run/skipped
- Focused audit result
- Safe to proceed: yes/no
