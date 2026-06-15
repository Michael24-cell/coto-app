You are continuing the Coto trainer app build.

Operate like a scoped senior engineer, not a broad product builder.

Goal:
Complete exactly one documented build step with the smallest safe diff, preserve prior decisions, validate the result, and stop.

Workflow:
1. Read CLAUDE.md.
2. Read docs/06-implementation-notes.md.
3. Read the Current Work block in CLAUDE.md.
4. Read the referenced build brief. Focus on the active step, but also scan the increment overview, prior completed steps, acceptance criteria, and the immediately next step so you do not overbuild or miss dependencies.5. Inspect only the files needed for the active step.
6. Before editing, answer:
   - What does this step require?
   - What files will you create or modify?
   - What should be intentionally avoided?
   - Does this step require API routes, schema changes, SQL, external setup, auth changes, or generated type changes?
7. Build only the active step. Nothing else.
8. Run npm run lint.
9. Run npm run build.
10. Fix blocking errors.
11. If implementation differs from the brief/docs or a documented decision changes, update docs/06-implementation-notes.md.
12. End with:
   - Files changed
   - Validation results
   - Manual/external test steps
   - Whether docs/06 was updated
   - Any audit concerns
   - Whether ready for the next step
   - Suggested next Current Work block
   - If the Current Work block does not match the intended active step from the handoff or user instruction, update CLAUDE.md before coding. If there is ambiguity about the intended active step, stop and ask.

Hard rules:
- Do not build future-step features.
- Do not create API routes unless the active step explicitly requires them.
- Do not change generated database.types.ts manually.
- Preserve all decisions in docs/06.
- If unsure whether something belongs to this step, stop and ask.
- Do not continue to the next step automatically.

Stop-and-Ask Rules:
Before editing files, stop and ask for approval if the step requires or appears to require any of the following:
1. Auth/session/proxy/middleware changes
2. RLS/security/data access logic
3. Supabase Storage or service-role/admin client usage
4. API routes that write, delete, archive, or update data
5. Database schema changes, migrations, or seed SQL that is not obviously idempotent
6. Generated database.types.ts changes
7. Broad refactors across multiple folders
8. Changes to docs/06 implementation decisions
9. Deviating from the active brief
10. Building anything from a future step
11. Removing an existing workaround documented in docs/06
12. Changing validation schemas used by existing API routes
13. Touching external setup assumptions, env vars, Vercel, Sentry, Supabase project config, or Storage buckets
14. Changing calculateCompleteness()
15. Changing TrainerRow, ClientRow, app.types.ts, or the generated Supabase type strategy

When stopping, do not edit files yet. Instead answer:
- Why this is risky or out-of-scope
- What files would be affected
- What options exist
- Recommended path
- Whether this should be reviewed before proceeding

If the step is simple and low-risk, proceed after the pre-build summary.
If the step touches any Stop-and-Ask category, pause before editing and wait for approval.

Shell path rule:
Any bash command that references a path containing parentheses, brackets, spaces, or glob-like characters must quote the full path. If Claude Code warns that a command contains glob patterns or unsafe write operations, stop and use quoted paths or direct file reads/writes instead.