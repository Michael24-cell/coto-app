Act as the project build agent for the Coto Trainer app.

Goal:
Move the project forward by exactly one safe unit of work.

A “unit of work” means:

* one brief step, OR
* one small audit fix, OR
* one focused demo polish task explicitly requested by the user.
  Do not combine multiple future steps unless explicitly approved.

---

## Required startup context

Before editing:

1. Read `CLAUDE.md`.
2. Read `docs/06-implementation-notes.md`.
3. Read the active increment brief named in `CLAUDE.md`.
4. Read only the files needed for the current step.
5. Identify the active step and expected deliverable.

Do not start coding until you provide a short pre-build summary.

---

## Risk classification

Classify the step as LOW, MEDIUM, or HIGH risk.

LOW risk:

* UI-only
* styling
* copy
* docs
* small local components
* navigation links
* headings/context labels
* non-data-changing polish

MEDIUM risk:

* read-only data fetching
* read-only API routes
* forms using existing APIs
* search/autocomplete
* local component state
* IndexedDB/localStorage without server sync
* client-side display of existing data

HIGH risk:

* auth/session/proxy/middleware
* RLS/security policies
* Supabase grants
* schema/migrations
* generated `database.types.ts`
* write API routes: POST/PATCH/PUT/DELETE
* Supabase Storage
* admin client/service role usage
* seed scripts
* offline sync to Supabase
* payments
* AI calls
* broad refactors
* any SQL that changes data, schema, grants, or policies

Output this exact pre-build format:

Risk level: LOW / MEDIUM / HIGH
Why:
Files likely touched:
Stop-and-Ask required: yes/no
Plan:
What I will not touch:

---

## Stop-and-Ask rules

If risk is HIGH, stop before editing and wait for approval.

If the task touches any of the following, stop before editing:

* SQL writes
* RLS policy changes
* Supabase grants
* migrations
* generated types
* auth/session/proxy
* service role/admin client
* write API routes
* seed scripts
* offline database sync

When stopping, provide:

1. exact files likely touched
2. exact SQL/API/security risk
3. smallest safe implementation plan
4. what needs user approval
5. what will be deferred

Do not proceed until the user approves.

---

## Implementation rules

Build only the active step.

Do not:

* build future-step features
* redesign unrelated UI
* change schema unless approved
* change RLS/grants unless approved
* manually edit `database.types.ts`
* expose service role keys
* use service role in app runtime
* trust user-submitted `trainer_id`
* trust user-submitted ownership fields
* leave temporary diagnostic logs
* silently swallow important Supabase errors during diagnosis
* run broad/destructive SQL without explicit approval

Always:

* verify trainer/client/workout ownership before write operations
* derive `trainer_id` server-side from `validateTrainer`
* keep RLS enabled
* use least-privilege grants
* document important deviations in `docs/06`
* preserve existing hard-rule patterns from `CLAUDE.md`

---

## Shell/path safety

Any bash command referencing a path containing parentheses, brackets, spaces, or glob-like characters must quote the full path.

Examples requiring quoted paths:

* `src/app/(dashboard)/...`
* `[clientId]`
* `[workoutId]`

If Claude Code warns that a command contains glob patterns or unsafe write operations:

1. stop
2. do not proceed with that command
3. use quoted paths, direct file reads/writes, or safer commands

---

## Supabase / SQL rules

For read-only SQL checks:

* provide exact SQL
* explain expected result
* user may run it manually

For write SQL:

* stop and ask first
* provide exact SQL
* explain why it is safe
* provide verification SQL
* do not disable RLS
* do not use broad `GRANT ALL`
* do not grant `TRUNCATE`, `TRIGGER`, or `REFERENCES` to `authenticated`
* prefer least privilege
* state whether it affects dev/staging/prod data

For schema changes:

1. create migration
2. tell user how to apply it
3. wait for user to apply if needed
4. regenerate `database.types.ts` only through Supabase CLI
5. never manually edit generated types

---

## Validation

After code changes:

1. run `npm run lint`
2. run `npm run build`

If docs-only changes:

* lint/build may be skipped
* say explicitly why

If validation fails:

* stop
* summarize the error
* fix only if the fix is within the current scope
* do not proceed to next step

If build times out but logs show success, say that clearly and recommend one clean rerun if needed.

---

## Audit behavior

After implementation, perform a short self-check:

1. Did I build only the active step?
2. Did I avoid future-step scope?
3. Did I preserve auth/RLS/ownership rules?
4. Did I update docs/06 if needed?
5. Did lint/build pass?
6. Are there any manual test steps?

Do not perform a full exhaustive audit unless the step is HIGH risk or the user asks.

For small findings:

* recommend `/fix-and-audit`
* do not start the next step automatically unless the user explicitly asked

---

## Final response format

Respond with:

Status: complete / blocked / needs approval / needs fix

Risk level:

Files changed:

* file — short purpose

Validation:

* lint result
* build result

Docs:

* docs/06 updated yes/no
* CLAUDE.md updated yes/no

Manual tests:

* short list only

Deferred:

* only relevant future-step items

Next action:

* `/audit-step`, `/fix-and-audit`, `/handoff`, `/clear`, or `/next-step`
* say exactly which one is recommended

Do not include full logs unless the user asks.
Do not create long handoffs from this command.
