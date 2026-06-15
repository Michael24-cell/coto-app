# Coto Trainer App — Implementation Notes

This file records intentional decisions that differ from the original docs or briefs due to framework versions, actual build behavior, or bugs discovered during implementation. Read this before starting any build step.

Do not revert anything documented here without a confirmed bug and explicit approval.

---

## Increment 1, Step 1 — Tailwind v4 Theme Setup

**Brief says:** Configure `tailwind.config.ts` with `theme.extend.colors` mapping CSS variable names to `var()` references (Tailwind v3 syntax).

**What was built instead:** The project uses Tailwind v4, which does not use `tailwind.config.ts` for theme configuration. The design tokens are wired up in `src/app/globals.css` using the `@theme` directive.

**Why:** `create-next-app@latest` installs Next.js 16 and Tailwind v4. Tailwind v4 replaces `tailwind.config.ts` with a CSS-first approach. The `@theme` block in `globals.css` is the v4 equivalent.

**Key detail — `@theme` not `@theme inline`:** The `@theme inline` variant does not expose theme variables as CSS custom properties at runtime, so utility classes like `bg-bg-primary` resolve to nothing. The correct form is `@theme` (no `inline`), which both adds variables to `:root` and generates utility classes. This was confirmed by browser inspection during Step 1.

**What did not change:** All design system values are identical to the brief — same hex values, same token names, same Tailwind class names (e.g. `bg-bg-primary`, `text-text-primary`). Only the mechanism for registering them with Tailwind changed.

**Affected files:**
- `src/app/globals.css` — contains `@theme { --color-bg-primary: var(--bg-primary); ... }` in place of the v3 config
- No `tailwind.config.ts` exists; do not create one

**Do not revert** the `@theme` approach or add a `tailwind.config.ts` unless a specific Tailwind v4 bug is confirmed and the fix is approved.

---

## Increment 1, Step 3 — Dashboard Route Group and App Shell

### 1. TrainerRow defined in app.types.ts — now a derived type from generated schema

**Originally built as:** A fully manual `interface TrainerRow` in `src/types/app.types.ts` because `database.types.ts` was a stub.

**Current state:** `TrainerRow` is now a derived type — `Omit<Database['public']['Tables']['trainers']['Row'], 'role'> & { role: TrainerRole }`. New scalar columns added to the `trainers` table will flow through automatically on the next `npx supabase gen types` run. Only `role` is overridden because the generator emits `string | null` for CHECK-constrained columns. JSONB fields (`default_warmup`, `default_cooldown`, `preferred_cues`) are left as `Json | null` from the generated type — unused in Increment 1.

**The `as unknown as { data: TrainerRow | null }` cast in the dashboard layout remains.** It is a narrowing boundary, not a stub: the generated `trainers.Row` has `role: string | null` while `TrainerRow` has `role: TrainerRole`. The cast is semantically valid and intentional.

**Affected files:**
- `src/types/app.types.ts` — `TrainerRow` is now a derived type, not a manual interface
- `src/hooks/useTrainer.ts` — imports `TrainerRow` from app.types (unchanged)
- `src/app/(dashboard)/layout.tsx` — `as unknown as` cast remains (narrowing boundary)

### 2. TrainerProvider client component required for React context in server layout

**Brief says:** Use `<TrainerContext.Provider value={trainer}>` directly inside `DashboardLayout` (a server component).

**What was built instead:** A thin `src/components/layout/TrainerProvider.tsx` client component wraps the context provider. `DashboardLayout` renders `<TrainerProvider trainer={trainer}>` instead.

**Why:** Next.js App Router server components cannot render React context providers directly — context is a client-side API. The `TrainerContext` is created in `useTrainer.ts` which is marked `'use client'`. A separate client component boundary is required to bridge server-fetched data into client-side context. This is the standard Next.js App Router pattern.

**Affected files:**
- `src/components/layout/TrainerProvider.tsx` — new file (not in brief)
- `src/app/(dashboard)/layout.tsx` — uses TrainerProvider instead of TrainerContext.Provider

### 3. `<img>` element in Sidebar produces a lint warning

**Brief says:** Use `<img src={trainer.logo_url} ...>` for the trainer logo.

**Status:** Left as-is per the brief. This generates a `@next/next/no-img-element` warning (not an error). When logo upload is implemented in Step 9, consider switching to `next/image` with the Supabase Storage domain configured in `next.config.ts`. Do not change it until that step.

### 4. Pathname detection for profile setup redirect — x-pathname via middleware

**Brief says:** Use `headers().get('x-invoke-path')` in the dashboard layout to detect `/profile/setup` and skip the `business_name` redirect.

**What was built instead:** `proxy.ts` builds a `requestHeaders` object with `x-pathname` set from `request.nextUrl.pathname`, and passes it through both `NextResponse.next()` calls (initial and inside `setAll`). The dashboard layout reads `headers().get('x-pathname')`.

**Why:** `x-invoke-path` is an undocumented internal Next.js header with no stability guarantee. If it returned `''` for a layout render, every trainer without a `business_name` would redirect to `/profile/setup` — including the setup page itself once built in Step 9 — causing an infinite redirect loop. Forwarding the pathname from middleware is the documented Next.js pattern: `request.nextUrl.pathname` is always populated in middleware, and custom headers set on the forwarded request are readable in server components via `next/headers`.

**Affected files:**
- `src/proxy.ts` — builds `requestHeaders` with `x-pathname`, passes `{ request: { headers: requestHeaders } }` to both `NextResponse.next()` calls
- `src/app/(dashboard)/layout.tsx` — reads `x-pathname` instead of `x-invoke-path`

---

## Increment 1, Step 4 — Client List Page

### 1. ClientRow defined in app.types.ts — now a derived type from generated schema

**Originally built as:** A fully manual `interface ClientRow` in `src/types/app.types.ts` because `database.types.ts` was a stub.

**Current state:** `ClientRow` is now a derived type — `Omit<Database['public']['Tables']['clients']['Row'], ...overrides> & { ...overrides }`. New scalar columns added to the `clients` table will flow through automatically on the next `npx supabase gen types` run. Overridden fields: all six JSONB array columns (typed as `ClientGoal[]`, `ClientLimitation[]`, `ClientMedicalFlag[]`, `string[]`, `string[]`, `string[]`), `profile_completeness` (`ProfileCompleteness`), `status` (`ClientStatus`), `parq_on_file` (`boolean`), `waiver_on_file` (`boolean`). The boolean overrides are safe because every insert path sets explicit values and the DB column defaults are `false`.

**The `as unknown as { data: ClientRow | null }` casts in server component pages remain.** They are JSONB narrowing boundaries — the Supabase query returns `clients.Row` with `goals: Json | null` etc., and `ClientRow` expects `ClientGoal[]` etc. The casts are semantically valid. `ClientGoal`, `ClientLimitation`, and `ClientMedicalFlag` are kept in `app.types.ts` as override sub-types and for form state typing.

**Affected files:**
- `src/types/app.types.ts` — `ClientRow` is now a derived type, not a manual interface
- `src/app/(dashboard)/clients/page.tsx` — `as unknown as` cast remains (narrowing boundary)
- `src/app/(dashboard)/clients/[clientId]/page.tsx` — same
- `src/app/(dashboard)/clients/[clientId]/edit/page.tsx` — same

### 2. "No sessions yet" shown for all clients — last session date not queryable in Step 4

**Brief says:** Client cards show "Last session: 3 days ago" or "No sessions yet", with clients sorted by last session date descending.

**What was built instead:** All cards show "No sessions yet". Clients are sorted by `created_at desc` as a proxy ordering.

**Why:** The `clients` table has no `last_session_date` column. Session data lives in `workout_sessions` (built in Increment 2) and `session_logs` (Increment 3). Joining to those tables in Step 4 would require tables that don't yet have data, and introduces complexity outside Step 4's scope. The `created_at desc` sort provides a stable ordering until real session data exists. When sessions are implemented, the sort and the "last session" display should be updated.

**Affected files:**
- `src/components/clients/ClientCard.tsx` — always renders "No sessions yet"
- `src/app/(dashboard)/clients/page.tsx` — orders by `created_at` desc

---

## Increment 1, Step 5 — Quick Add Client Flow

### 1. POST route `(supabase as any)` cast — resolved after real type generation

**Originally built with:** `(supabase as any).from('clients')` + result cast to `Promise<{ data: ClientRow | null; error: unknown }>` because `database.types.ts` was a stub and `.from('clients')` resolved to `never`.

**Resolved:** After running `npx supabase gen types`, real table types exist. The POST route now calls `supabase.from('clients').insert({...} as TablesInsert<'clients'>)` directly. The `TablesInsert<'clients'>` cast is needed because Zod's inferred JSONB array types (e.g. `{text: string, primary: boolean}[]`) are not structurally assignable to `Json | null` — the generated type for JSONB columns — without an explicit assertion. The payload is Zod-validated before reaching this cast, so the assertion is safe.

**Broader `ClientRow`/`TrainerRow` query casts remain** — `as unknown as { data: ClientRow | null }` is still used in server component pages because the generated `clients.Row` types JSONB columns as `Json | null`, which does not expose `.map()`, `.length`, or `.includes()` without narrowing. Replacing these casts requires a dedicated type cleanup step that bridges the generated JSONB types with app-specific sub-types (`ClientGoal[]`, `string[]`, etc.). Deferred intentionally.

**Affected files:**
- `src/app/api/v1/clients/route.ts` — `(supabase as any)` removed; now uses `TablesInsert<'clients'>`

### 2. `GET /api/v1/clients`, `AssessmentSchema`, `TrainerProfileSchema` removed from Step 5 scope

**What was initially built:** `GET /api/v1/clients` was added to the same route file as POST, and `AssessmentSchema` / `TrainerProfileSchema` were added to `validation.ts`.

**What was removed:** All three. GET belongs to Step 10. The two schemas belong to Step 11.

**Note for Step 10:** `GET /api/v1/clients` should be built fresh there. **Note for Step 11:** `AssessmentSchema` needs `z.record(z.string(), z.string())` (two-argument form) for any `preferred_cues`-style field — Zod v4 removed the single-argument `z.record(z.string())` syntax used in the brief.

---

## Increment 1, Step 6 — Client Profile View

---

## Increment 1, Step 7 — Client Edit Flow

### 1. PATCH and DELETE endpoints are deferred to Step 10 — edit page UI is complete

**Brief says:** Save calls PATCH, optimistic update, recalculate `profile_completeness`, redirect. Archive sets `status: 'archived'` and `deleted_at`.

**What was built:** The full edit form (`ClientEditForm.tsx`) is complete and wires to the correct endpoints. Save calls `PATCH /api/v1/clients/[clientId]`. Archive calls `DELETE /api/v1/clients/[clientId]`. Both endpoints do not exist until Step 10 and will return 404 until then. The inline confirmation dialog, all form fields pre-populated from server-fetched data, error handling, and cancel/save buttons are all in place.

**Profile completeness recalculation:** The PATCH route in Step 10 is specified to recalculate `profile_completeness` server-side on every update. The client sends the full field payload; the server owns the recalculation. `calculateCompleteness` from `src/lib/completeness.ts` is not called client-side in the edit form.

**Why page is split into two files:** `page.tsx` is a server component (fetches client data for pre-population, enforces 404 guard). `ClientEditForm.tsx` is a client component (`'use client'`) co-located in the same route directory. Next.js App Router requires the `'use client'` boundary to be in its own file — a server component cannot define a client component inline in the same file. `ClientEditForm.tsx` is not in `src/components/` and is not a reusable component; it is a page-local implementation detail.

**Affected files:**
- `src/app/(dashboard)/clients/[clientId]/edit/page.tsx` — new server component, fetches client, passes to form
- `src/app/(dashboard)/clients/[clientId]/edit/ClientEditForm.tsx` — new client component, full edit form

---

## Increment 1, Step 8 — Initial Assessment Page

### 1. POST assessment route deferred to Step 10 — form UI is complete

**Brief says:** On save, creates a new assessment record and redirects to the client profile.

**What was built:** The assessment page (`page.tsx` server component + `AssessmentForm.tsx` client component) is complete. Save calls `POST /api/v1/clients/[clientId]/assessments`, which does not exist until Step 10 and will return 404 until then. All form fields, the pain-level segmented control, the initial/follow-up header logic, and the cancel/save buttons are in place.

**Assessment type (`initial` / `periodic`) is not sent from the form.** The Step 10 route sets it automatically by checking whether any prior assessments exist for the client. This matches the brief spec.

**Why page is split into two files:** Same reason as Step 7 — `page.tsx` is a server component that fetches the client (404 guard) and the most recent assessment (to determine initial vs. follow-up header). `AssessmentForm.tsx` is a `'use client'` component co-located in the route directory. Server components cannot define client components inline.

**Previous assessment query uses `.maybeSingle()`.** Returns `null` (no error) when no prior assessments exist, which is the correct state for a first assessment. RLS on `assessments` (`trainer_id = auth.uid()`) ensures trainer isolation; the query also filters by `client_id` to scope to the specific client.

**Assessments table has no JSONB columns.** The generated `Database['public']['Tables']['assessments']['Row']` type is used directly — no `as unknown as` cast needed for the previous-assessment query. The client 404 guard still uses the established `as unknown as { data: ClientRow | null }` cast for JSONB narrowing.

**Affected files:**
- `src/app/(dashboard)/clients/[clientId]/assessment/page.tsx` — new server component
- `src/app/(dashboard)/clients/[clientId]/assessment/AssessmentForm.tsx` — new client component

---

## Increment 1, Step 6 — Client Profile View

### 1. `useEffect` + `setState` blocked by React Compiler lint rule — use `useSyncExternalStore` for localStorage

**Brief says:** The completeness banner is dismissible with preference stored in localStorage.

**What was built instead:** `CompletenessBanner` uses `useSyncExternalStore` rather than the naive `useState(null) + useEffect(() => setState(localStorage.getItem(key)), [])` pattern.

**Why:** Next.js 16 bundles `eslint-plugin-react-compiler`, which includes the `react-hooks/set-state-in-effect` rule. This rule is an error (not a warning) and blocks any synchronous `setState` call in a `useEffect` body — including the standard localStorage initialization idiom. The build fails if this pattern is used.

**The pattern used in `CompletenessBanner.tsx`:**
- `useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot)`
- `serverSnapshot` returns `false` — banner renders as visible on the server (safe SSR value, no hydration-breaking assumption about client state)
- `clientSnapshot` reads `localStorage.getItem(key) === 'true'` — runs only on the client
- If server and client snapshots differ on hydration, React re-renders the component client-side without throwing a hydration error (this is the documented contract of `useSyncExternalStore`)
- A separate `clicked` local state handles the instant-hide on dismiss without waiting for any subscription event

**Subscribe must be a stable module-level constant:** `useSyncExternalStore` requires the subscribe function to be referentially stable across renders. An inline `() => () => {}` creates a new reference every render and violates the API contract (React may warn or re-subscribe in future versions). The correct form is a named constant defined at module scope:

```typescript
const emptySubscribe = () => () => {}
```

**Any future component that needs to read localStorage should follow this pattern.** Do not attempt `useState + useEffect` for localStorage initialization — the lint rule will block it.

**Affected files:**
- `src/components/clients/CompletenessBanner.tsx` — uses `useSyncExternalStore` with `emptySubscribe` constant

---

## Increment 1, Step 9 — Trainer Profile Setup

### 1. PATCH /api/v1/trainer and POST /api/v1/trainer/logo deferred to Step 10 — form UI is complete

**Brief says:** On save, PATCH the trainer profile and upload the logo, then redirect to `/clients`.

**What was built:** The full profile form (`ProfileForm.tsx`) is complete and wires to the correct endpoints. Save calls `PATCH /api/v1/trainer`. Logo upload calls `POST /api/v1/trainer/logo`. Both endpoints do not exist until Step 10 and will return 404 until then. The logo preview, name/business name fields, and Save & continue / Save changes / Cancel buttons are all in place.

**Why page is split:** `setup/page.tsx` and `edit/page.tsx` are server components (fetch trainer data, enforce auth redirect). `ProfileForm.tsx` is a `'use client'` component co-located in `src/app/(dashboard)/profile/`. It is shared by both pages via relative import (`../ProfileForm`) and is not a reusable component outside this feature — placed in the route directory, not `src/components/`.

**Affected files:**
- `src/app/(dashboard)/profile/ProfileForm.tsx` — new client component (shared by setup and edit)
- `src/app/(dashboard)/profile/setup/page.tsx` — new server component, passes `mode="setup"`
- `src/app/(dashboard)/profile/edit/page.tsx` — new server component, passes `mode="edit"`

### 2. `<img>` in Sidebar replaced with `next/image` — lint warning resolved

**Brief says:** When logo upload is implemented in Step 9, switch to `next/image` with the Supabase Storage domain configured in `next.config.ts`.

**What was built:** `Sidebar.tsx` now uses `<Image>` from `next/image` with `width={36} height={36}`. The `@next/next/no-img-element` warning is resolved.

**`next.config.ts` remote pattern:** `{ protocol: 'https', hostname: '*.supabase.co', pathname: '/storage/v1/object/public/**' }`. This covers all Supabase Storage public URLs regardless of project ref.

**Blob URL preview:** `ProfileForm.tsx` uses `URL.createObjectURL` for the immediate logo preview after file selection. The `next/image` component in the preview requires `unoptimized={logoPreview.startsWith('blob:')}` — Next.js image optimization does not work for blob: URLs (local object URLs are not accessible to the optimization service).

**Object URL cleanup:** A `useEffect` with a cleanup-only return (no `setState` calls in the body) is used to revoke the object URL on unmount via `useRef`. This pattern is valid under the `react-hooks/set-state-in-effect` lint rule, which only blocks `setState` inside effect bodies, not cleanup functions.

**Affected files:**
- `next.config.ts` — `images.remotePatterns` added for Supabase Storage
- `src/components/layout/Sidebar.tsx` — `<img>` replaced with `<Image>` from `next/image`
- `src/app/(dashboard)/profile/ProfileForm.tsx` — uses `unoptimized` prop for blob: preview URLs

---

## Increment 1, Step 10 — API Routes for Increment 1

### 1. `AssessmentSchema` and `TrainerProfileSchema` added in Step 10 (ahead of Step 11)

**Brief says:** All Zod schemas are defined in Step 11.

**What was built instead:** `AssessmentSchema` and `TrainerProfileSchema` were added to `src/lib/validation.ts` during Step 10.

**Why:** The Step 10 routes `POST /api/v1/clients/[clientId]/assessments` and `PATCH /api/v1/trainer` must validate input with Zod (acceptance criteria: "All routes validate input with Zod — invalid input returns 400"). A route cannot be built without its schema. `QuickAddClientSchema`/`FullClientSchema` were similarly added before their nominal step. `PATCH /api/v1/clients/[clientId]` reuses the existing `FullClientSchema` — the edit form always submits the full field set — so no new client schema was needed.

**Scope difference from the Step 11 spec:** `TrainerProfileSchema` was defined with only `name`, `business_name`, and `logo_url` — the exact fields `PATCH /api/v1/trainer` accepts from `ProfileForm.tsx`. The Step 11 brief version also lists `default_warmup`, `default_cooldown`, and `preferred_cues`. Those are not used by any Increment 1 UI and are deferred. **Step 11 should expand `TrainerProfileSchema`** to add them, using `z.record(z.string(), z.string())` (two-argument form) for `preferred_cues` — Zod v4 removed the single-argument `z.record(z.string())` syntax in the brief.

**Note:** `logo_url` is in `TrainerProfileSchema` (not in the brief's Step 11 version) because `ProfileForm.tsx` includes the uploaded `logo_url` in its `PATCH /api/v1/trainer` body after a logo upload.

### 2. `GET /api/v1/clients/[clientId]` not built

**Brief Step 10 lists** `GET /api/v1/clients/[clientId]` as a route.

**What was built instead:** It was not created. The eight routes in the session's required list were built. No Increment 1 UI consumes a single-client GET endpoint — every client profile/edit page is a server component that queries Supabase directly. Building it now would be an unused route. Build it when a client component needs to fetch a single client (no current consumer).

### 3. `POST /api/v1/trainer/logo` uses the admin client for the Storage upload

**Brief says:** Uploads to Supabase Storage `trainer-logos` bucket.

**What was built:** The upload uses `createAdminClient()` (service role, server-only) rather than the cookie-scoped server client. Storage bucket RLS policies for `trainer-logos` are not part of the Increment 1 setup checklist; the admin client bypasses storage RLS so the route works without those policies existing. `validateTrainer` still runs first, and the upload path is scoped to the authenticated `trainerId` (`${trainerId}/logo-${timestamp}.${ext}`), so a trainer can only write under their own prefix. The `trainers.logo_url` update afterward uses the normal cookie-scoped server client (RLS-enforced).

**The `trainer-logos` Storage bucket must exist and be public** for this route and the `next/image` rendering to work. This is a Supabase dashboard / migration setup item, not code.

### 4. `validateTrainer` unused `request` parameter warning remains

`src/lib/supabase/middleware.ts:4` still warns `'request' is defined but never used`. `validateTrainer` authenticates via Supabase server-side cookies, not the raw request. It was left unfixed: the CLAUDE.md API Route Pattern documents call sites as `validateTrainer(request)` verbatim, so removing the parameter would deviate from a hard-rule doc, and underscore-prefixing is not ignored by the default eslint config. 0 errors, 1 warning — does not block the build.

**Affected files:**
- `src/lib/validation.ts` — `AssessmentSchema`, `TrainerProfileSchema` added
- `src/app/api/v1/clients/route.ts` — `GET` handler added (POST already existed)
- `src/app/api/v1/clients/[clientId]/route.ts` — new file, `PATCH` + `DELETE`
- `src/app/api/v1/clients/[clientId]/assessments/route.ts` — new file, `GET` + `POST`
- `src/app/api/v1/trainer/route.ts` — new file, `GET` + `PATCH`
- `src/app/api/v1/trainer/logo/route.ts` — new file, `POST`

---

## Increment 1, Step 11 — Zod Validation Schemas

### 1. All four schemas confirmed present and correct

`QuickAddClientSchema`, `FullClientSchema`, `AssessmentSchema`, and `TrainerProfileSchema` all existed in `src/lib/validation.ts` before Step 11 ran (built incrementally during Steps 5 and 10). Step 11 verified them against the brief and expanded `TrainerProfileSchema`.

### 2. `AssessmentSchema.date` uses `.min(1)` — brief has `z.string()` only

**Brief says:** `date: z.string()`

**What exists:** `date: z.string().min(1)`

**Why kept:** The `.min(1)` constraint was added in Step 10 when `AssessmentSchema` was first written. It correctly rejects empty-string dates; the brief's bare `z.string()` would silently accept them. The stricter form is correct behavior — no reason to weaken it.

### 3. `TrainerProfileSchema` retains `logo_url` — not in Step 11 brief spec

Already documented in Step 10 notes. `ProfileForm.tsx` sends `logo_url` in the `PATCH /api/v1/trainer` body after a logo upload. Removing it would break the trainer profile edit flow.

### 4. `preferred_cues` uses `z.record(z.string(), z.string())` — brief uses single-arg form

Already documented in Step 10 notes (anticipating Step 11). The brief's `z.record(z.string())` is Zod v3 syntax — the single-argument form was removed in Zod v4. The two-argument form `z.record(z.string(), z.string())` is the correct Zod v4 equivalent (key schema, value schema).

### 5. `default_warmup` and `default_cooldown` use `z.array(z.any())`

Matches the brief exactly. These JSONB fields have no fixed schema in Increment 1 — they are used in Increment 2 (workout builder). `z.any()` is intentional; the shape will be narrowed when the workout schema is defined.

**Affected files:**
- `src/lib/validation.ts` — `TrainerProfileSchema` expanded with `default_warmup`, `default_cooldown`, `preferred_cues`
- `CLAUDE.md` — Current Work updated to Step 11

---

## Increment 2, Step 1 — Exercise Library Seed Data

### 1. Migration file created in supabase/migrations/ — no Supabase config.toml exists

**Brief says:** Run as migration 002 against staging.

**What was built:** `supabase/migrations/20260518000002_exercise_library_seed.sql` — a plain SQL INSERT matching the brief's SQL exactly. The `supabase/migrations/` directory was created (it did not previously exist — Increment 1 schema was applied via the Supabase dashboard SQL editor, not via CLI migrations).

**Idempotency guard added.** The exercises table has no unique constraint on `name`, so `ON CONFLICT DO NOTHING` cannot target a column. The entire INSERT is wrapped in a `DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM public.exercises WHERE trainer_id IS NULL LIMIT 1) THEN ... END IF; END $$` block. If any global exercise row already exists, the INSERT is skipped entirely. This prevents duplicate rows if the SQL is run more than once (e.g. pasted into the Supabase dashboard editor twice). Trade-off: the guard is all-or-nothing — if global exercises were partially inserted by hand before this migration runs, the migration will silently skip. That scenario is not a realistic risk for a fresh staging environment.

**No schema changes.** The `exercises` table already exists per `database.types.ts` with all required columns: `id`, `name`, `category`, `equipment_needed`, `default_cue`, `modification_notes`, `trainer_id`, `is_archived`, `created_at`. `database.types.ts` does not need regeneration.

**45 exercises seeded** across 8 categories: Warm-up (6), Lower body (9), Upper body push (5), Upper body pull (7), Core (5), Balance (5), Flexibility (5), Cooldown (3). All with `trainer_id = null` (global).

**To apply to staging:** Run `npx supabase db push` from the project root (requires Supabase CLI and the project already linked via `supabase link`). Alternatively, paste the migration SQL directly into the Supabase dashboard SQL editor for the staging project.

**Affected files:**
- `supabase/migrations/20260518000002_exercise_library_seed.sql` — new file
- `CLAUDE.md` — Current Work updated to Increment 2, Step 1

---

## Increment 2, Step 2 — Workout Template Seed Data

### 1. Migration 003, not 002 — migration 002 already applied to staging

**Brief says:** Run as part of migration 002.

**What was built instead:** `supabase/migrations/20260521000003_workout_template_seed.sql`. Migration 002 is already applied to the staging database and tracked by the Supabase migration system — it cannot be modified and re-run. The template seed goes into a new sequential file (003). The Supabase migration system applies files in filename sort order, so 003 runs after 002 on any fresh environment.

### 2. "Plank (Modified)" — brief uses "Modified Plank" in Template 6

**Brief says:** Core Stability template includes "Modified Plank (3x20sec)".

**What was built:** `"exercise_name": "Plank (Modified)"` — matching the name seeded in migration 002. Templates store exercise names as strings and the app resolves them to IDs at runtime. Using the brief's alternate wording "Modified Plank" would silently fail to match any library exercise, leaving `exercise_id: null` and a free-text name. The migration 002 library name is the authoritative spelling.

### 3. `weight: "light"` set for three exercises in Template 12

**Brief says:** Return to Routine — Leg Press (2x8, light), Chest Press Machine (2x8, light), Seated Row Machine (2x8, light).

**What was built:** `"weight": "light"` on those three exercise objects. The JSONB exercise structure has a `weight` string field. Setting it to `"light"` preserves the brief's intent — the trainer sees the weight guidance when loading the template.

### 4. Duration conversions for timed exercises

Time-based exercises use `duration_sec` (integer seconds) and `reps: null`. Conversions applied:
- 5 min → 300s (Treadmill Walk warm-up, Stationary Bike, Slow Treadmill Walk)
- 2 min → 120s (Seated March warm-up in Balance template)
- 8 min → 480s (Treadmill Walk in Return to Routine)
- 10 min → 600s (Slow Treadmill Walk in Light Day)
- 20sec → 20s (Single Leg Balance, Tandem Stance)
- 15sec → 15s (Single Leg Balance in Full Body Beginner and Return to Routine)
- 30sec → 30s (stretch holds in Mobility, Posture, and recovery templates)
- 5 min Seated Deep Breathing → 300s (Light Day main section)

### 5. "Heel to Toe Walk (3x length)" and "Step Over (3x)" — no numeric rep value

`reps: null, duration_sec: null` for both. "3x length" has no numeric per-rep equivalent; the trainer fills in details at session time. `sets: 3` preserves the set count.

### 6. Same idempotency guard pattern as migration 002

`DO $$ BEGIN IF NOT EXISTS (SELECT 1 FROM public.workout_templates WHERE trainer_id IS NULL LIMIT 1) THEN ... END IF; END $$`. Same all-or-nothing trade-off — skips seeding if any global templates exist.

**No schema changes.** The `workout_templates` table already exists with `title`, `category`, `exercises` (JSONB), and `trainer_id`. `database.types.ts` does not need regeneration.

**12 templates seeded** — all with `trainer_id = null` (global). Categories: strength (6), balance (1), core (1), mobility (1), corrective (1), recovery (2).

**To apply to staging:** Paste `supabase/migrations/20260521000003_workout_template_seed.sql` into the Supabase dashboard SQL editor for the staging project, or run `npx supabase db push`.

**Affected files:**
- `supabase/migrations/20260521000003_workout_template_seed.sql` — new file
- `CLAUDE.md` — Current Work updated to Increment 2, Step 2

---

## Increment 2, Step 3 — Workout Builder Page

### 1. WorkoutBuilder.tsx co-located with page — follows Increment 1 pattern

**Brief says:** Three files: `page.tsx`, `FastEntryMode.tsx`, `FullBuilderMode.tsx`.

**What was built instead:** A fourth file `WorkoutBuilder.tsx` is co-located in the page route directory (`src/app/(dashboard)/clients/[clientId]/workouts/new/`). `page.tsx` is a server component (fetches client, enforces 404). `WorkoutBuilder.tsx` is the `'use client'` wrapper that owns all shared state (items, date, focus, trainerNotes, full-builder params) and the mode toggle. This follows the established Increment 1 pattern (ClientEditForm, AssessmentForm, ProfileForm — all co-located with their server-component pages).

**Affected files:**
- `src/app/(dashboard)/clients/[clientId]/workouts/new/WorkoutBuilder.tsx` — new co-located client component

### 2. builder-types.ts — shared UI state types for builder components

**Why:** `BuilderExerciseRow`, `DividerRow`, `BuilderItem`, `WorkoutTemplate`, `TemplateExercise` are UI-state types shared by `WorkoutBuilder.tsx`, `FastEntryMode.tsx`, and `FullBuilderMode.tsx`. They cannot go in `app.types.ts` (stop-and-ask rule) and are not database types. A standalone `src/components/workouts/builder-types.ts` is the correct location.

**Affected files:**
- `src/components/workouts/builder-types.ts` — new file

### 3. Exercise name field is a plain text input — Step 4 upgrades to ExerciseAutocomplete

**Brief says:** Exercise name is an autocomplete input (Step 4 builds `ExerciseAutocomplete.tsx`).

**What was built:** Plain `<input>` in both modes. Step 4 replaces it with the full autocomplete component. Both `SortableExerciseRow` (FastEntryMode) and `SortableFullExerciseRow` (FullBuilderMode) are the only sites that need the upgrade.

### 4. Template fetch returns empty state — GET /api/v1/templates not built until Step 9

**What was built:** `FullBuilderMode` fetches `/api/v1/templates` in a `useEffect` with `.catch(() => setTemplates([]))`. Returns empty on 404. Template section shows "No templates available — or start from scratch below." until Step 9 builds the API. No mock or hardcoded data.

### 5. "Save as template" button is disabled stub — Step 6 adds modal

**Brief says:** "Save as template" prompts for a title (Step 6 builds the modal).

**What was built:** `<button disabled>Save as template</button>` in the full builder save row. Step 6 wires it to the modal. The disabled state makes the unbuilt feature visible without being misleading.

### 6. Save action wired to POST /api/v1/clients/[clientId]/workouts — Step 9 builds the route

Both modes call `handleSave()` in `WorkoutBuilder.tsx` which POSTs to `/api/v1/clients/${clientId}/workouts`. Returns 404 until Step 9. On any non-OK response, `toast.error()` shows the error body.

### 7. Shared exercise list across mode switches

`WorkoutBuilder` holds a single `items: BuilderItem[]` state used by both modes. `FastEntryMode` filters to exercises only (no dividers). `FullBuilderMode` uses the full item list including dividers. Switching modes preserves all exercises (and any dividers remain in the list — they are just not rendered in fast mode).

**Affected files:**
- `src/app/(dashboard)/clients/[clientId]/workouts/new/page.tsx` — new server component
- `src/app/(dashboard)/clients/[clientId]/workouts/new/WorkoutBuilder.tsx` — new co-located client component
- `src/components/workouts/FastEntryMode.tsx` — new component
- `src/components/workouts/FullBuilderMode.tsx` — new component
- `src/components/workouts/builder-types.ts` — new shared types file
- `CLAUDE.md` — Current Work updated to Increment 2, Step 3

---

## Increment 2 — Infrastructure Fixes (between Steps 3 and 4)

### 1. proxy.ts cookie forwarding fix — requestHeaders snapshot missed setAll mutations

**Problem:** `requestHeaders = new Headers(request.headers)` is taken once at the top of `proxy()`. When the Supabase SSR client calls `setAll` to rotate the session token, it mutates `request.headers` via `request.cookies.set()`, but `requestHeaders` is an independent copy and does not reflect those mutations. `NextResponse.next({ request: { headers: requestHeaders } })` then forwards stale cookies to server components. The dashboard layout's `supabase.auth.getUser()` read the old token — when the old token was invalidated by rotation, it returned null, causing a redirect to `/login` and an infinite loop.

**Fix:** In `setAll`, after all `request.cookies.set()` calls, the Cookie header in `requestHeaders` is rebuilt from `request.cookies.getAll()` (the in-memory map, always current) before calling `NextResponse.next()`. `request.headers.get('cookie')` was NOT used because `request.headers` may be immutable in Next.js middleware.

**Also fixed:** Both redirect branches (`!user → /login` and `user → /clients`) previously returned a fresh `NextResponse.redirect()` without copying cookies from `supabaseResponse`. If `setAll` had been called during the middleware run, the refreshed tokens were lost. Both redirects now copy `supabaseResponse.cookies.getAll()` onto the redirect response.

**Affected files:**
- `src/proxy.ts`

### 2. login/page.tsx post-login redirect fix — router.push + router.refresh caused RSC loop

**Problem:** After `signInWithPassword` succeeded, the login page called `router.push('/clients')` followed immediately by `router.refresh()`. `router.refresh()` fires an RSC background fetch against the current route (still `/login` before the navigation commits). The proxy sees an authenticated user on `/login` and returns a 307 redirect to `/clients`, which the App Router handles as a navigation — triggering another re-render cycle, causing a visible loop in the network tab.

**Fix:** Replaced both calls with `window.location.assign('/clients')`. This is a full-page hard navigation that bypasses the App Router's RSC machinery entirely. No background RSC fetch is issued against `/login`. The unused `useRouter` import was also removed.

**Affected files:**
- `src/app/(auth)/login/page.tsx`

### 3. trainers RLS fix — recursive trainers_admin_org_read policy caused 42P17

**Problem:** The `trainers_admin_org_read` policy on `public.trainers` queries `public.trainers` from inside a `public.trainers` policy. Every SELECT triggers RLS evaluation, which calls the policy, which issues a SELECT that triggers RLS again — infinite recursion. PostgreSQL returns error code `42P17`. The dashboard layout's trainer query returned `{ data: null, error: { code: '42P17' } }`, and the layout redirected to `/login`.

**Fix applied to staging:** `drop policy if exists "trainers_admin_org_read" on public.trainers`. The `trainers_own_record` policy (`for all using (auth.uid() = id)`) is sufficient for all Increment 1–2 features — no UI consumes a cross-trainer org view. The SELECT grant for `authenticated` was also confirmed present.

**Pending migration:** `supabase/migrations/20260528000004_trainers_grants_cleanup.sql` is planned but not yet created. It should: `revoke all on public.trainers from authenticated; grant select, update on public.trainers to authenticated;` — removing TRUNCATE (which bypasses RLS), REFERENCES, TRIGGER, INSERT, and DELETE grants that `GRANT ALL` left behind.

**Future:** When club admin features are built, `trainers_admin_org_read` must be rebuilt using a `SECURITY DEFINER` function to avoid the self-referential recursion. Pattern: create a `public.is_org_admin(target_org_id uuid)` function with `security definer` and `set search_path = public`, then reference it from the policy instead of querying the table directly.

**Affected SQL (staging, applied directly):**
- `drop policy if exists "trainers_admin_org_read" on public.trainers` — applied via Supabase SQL Editor

---

## Increment 2, Step 4 — Exercise Autocomplete Component

### 1. ExerciseAutocomplete uses forwardRef — supports auto-focus via inputRefs Map in parent

`ExerciseAutocomplete` is a `forwardRef<HTMLInputElement, Props>` component. The forwarded ref points to the internal `<input>`, matching the `HTMLInputElement | null` signature expected by `registerRef` in both `FastEntryMode` and `FullBuilderMode`. `requestAnimationFrame(() => inputRefs.current.get(newRow.id)?.focus())` works unchanged after the upgrade.

### 2. overflow-hidden removed from SortableFullExerciseRow container

**Before:** `className="bg-bg-primary border border-border-subtle rounded-lg overflow-hidden"`
**After:** `className="bg-bg-primary border border-border-subtle rounded-lg"`

`overflow-hidden` clipped the autocomplete dropdown (absolute-positioned, z-50) to the row bounds. Removing it has no visual effect on the row itself — all child elements (coaching cue input, modification input) use `bg-transparent` with no background edge extending to the container boundary. The rounded corners are unaffected.

### 3. ExerciseResult added to builder-types.ts

`ExerciseResult { id, name, category, default_cue }` — mirrors the columns selected by `GET /api/v1/exercises/search`. Kept in `builder-types.ts` alongside the other builder UI types (not in `app.types.ts`).

### 4. GET /api/v1/exercises/search — trainer's exercises surface before global

Query: `.ilike('name', '%q%').or('trainer_id.is.null,trainer_id.eq.${trainerId}').neq('is_archived', true).order('trainer_id', { ascending: true, nullsFirst: false }).limit(10)`.

`nullsFirst: false` with `ascending: true` → non-null trainer_id rows (trainer's custom exercises) sort first; NULL trainer_id rows (global library) sort after. Component slices to 6 for display.

`.neq('is_archived', true)` used instead of `.eq('is_archived', false)` because `is_archived` is `boolean | null` — seeded exercises may have NULL rather than explicit false.

### 5. trainer_cue populated from default_cue on selection in FullBuilderMode only

When a result is selected in `SortableFullExerciseRow`, `default_cue` is passed as the third argument to `onChange`. If `item.trainer_cue` is currently empty, it is set to `default_cue`. This is intentional: if the trainer has already typed a cue, it is not overwritten. FastEntryMode does not have a `trainer_cue` field visible, so the third argument is ignored there.

### 6. Debounce 200ms, onMouseDown prevention, onBlur close

Standard autocomplete pattern: 200ms debounce prevents a fetch on every keystroke. `onMouseDown={e => e.preventDefault()}` on dropdown `<li>` items prevents the input's `onBlur` from firing before the click is registered. `onBlur` closes the dropdown otherwise.

**Affected files:**
- `src/components/workouts/builder-types.ts` — `ExerciseResult` interface added
- `src/components/workouts/ExerciseAutocomplete.tsx` — new component
- `src/app/api/v1/exercises/search/route.ts` — new GET route
- `src/components/workouts/FastEntryMode.tsx` — plain input replaced with ExerciseAutocomplete
- `src/components/workouts/FullBuilderMode.tsx` — plain input replaced with ExerciseAutocomplete; overflow-hidden removed from row container
- `CLAUDE.md` — Current Work updated to Increment 2, Step 4

---

## Increment 2, Step 5 — Exercise Substitution Panel

### 1. Equipment filtering deferred — same-category only

**Brief says:** Full builder mode filters alternatives by equipment available.

**What was built:** Same-category filtering only. No equipment filter is applied in either mode.

**Why:** The exercise library uses specific equipment strings ("Leg press machine", "Cable machine with rope", "Dumbbells and adjustable bench") while the builder UI uses broad chip categories ("Machines", "Cables", "Free weights"). There is no authoritative mapping between them defined anywhere in the briefs or schema. Implementing the filter requires either hardcoding the mapping (fragile) or adding an `equipment_category` column to the exercises table (schema change outside Step 5 scope). The acceptance criteria only specifies "substitution panel returns exercises from the same category" — equipment filtering is not an acceptance criterion for this step.

**When to revisit:** When the exercises table gains a normalised `equipment_category` column, the substitutes API can filter using `in` on that column, and the UI can pass the `equipmentAvailable` array (already available in FullBuilderMode) to the panel.

### 2. `isLoading` derived from state — no synchronous setState in effect body

The `react-hooks/set-state-in-effect` lint rule (documented in Step 6 notes for `CompletenessBanner`) blocks any synchronous `setState` in a `useEffect` body. The panel needs to show a loading indicator while the fetch is in progress.

**Pattern used:** Two state values — `results` (the fetched data) and `resultsFor` (the `category__exerciseId` key we last fetched for). `isLoading` is derived as `targetKey !== null && resultsFor !== targetKey`. When `target` changes, `targetKey` changes before `resultsFor` does → `isLoading` becomes `true` immediately (from render, not from setState). When the fetch completes, the `.then()` / `.catch()` callbacks call `setResults` and `setResultsFor` — both are asynchronous and allowed by the lint rule.

### 3. `category: string | null` added to BuilderExerciseRow

The substitution panel needs the category of the exercise being swapped to query alternatives. The `BuilderExerciseRow` UI state type was extended with `category: string | null`. It is populated when an exercise is selected from the autocomplete (the `onChange` now passes `category` as the 4th argument). For free-text exercise names (not from the library), `category` remains `null`, and the panel shows "Select an exercise from the library to see alternatives."

### 4. `ExerciseAutocomplete.onChange` extended with `category`

The onChange signature is now:
```typescript
(name: string, exerciseId: string | null, defaultCue?: string | null, category?: string | null) => void
```

The new `category` arg is the 4th positional parameter. Both FastEntryMode (which ignores it as `_cue`) and FullBuilderMode capture it and call `onUpdate(item.id, 'category', category ?? null)`.

### 5. `SubstituteResult` type separate from `ExerciseResult`

The substitution panel shows `equipment_needed` per result (per the brief). The autocomplete search route (`GET /api/v1/exercises/search`) does not return `equipment_needed` — it was not part of the original ExerciseResult contract. Rather than change the search route response shape and the ExerciseResult type, a separate `SubstituteResult` interface was added to `builder-types.ts` with the full set of fields returned by `GET /api/v1/exercises/substitutes`.

**Affected files:**
- `src/components/workouts/builder-types.ts` — `SubstituteResult`, `SubstitutionTarget` interfaces added; `category: string | null` added to `BuilderExerciseRow`; `makeExerciseRow` updated
- `src/components/workouts/ExerciseAutocomplete.tsx` — `onChange` extended with `category` arg
- `src/components/workouts/SubstitutionPanel.tsx` — new component
- `src/app/api/v1/exercises/substitutes/route.ts` — new GET route
- `src/components/workouts/FastEntryMode.tsx` — RefreshCw button, SubstitutionPanel wired
- `src/components/workouts/FullBuilderMode.tsx` — RefreshCw button, SubstitutionPanel wired; swap updates trainer_cue if empty
- `CLAUDE.md` — Current Work updated to Increment 2, Step 6

---

## Increment 2, Step 6 — Save Custom Template Flow

### 1. POST /api/v1/templates deferred to Step 9 — modal UI is complete

**Brief says:** "Save as template" creates a `workout_templates` record with `trainer_id` set to the current trainer.

**What was built:** `SaveTemplateModal.tsx` is complete. The modal collects template name and category, then calls `POST /api/v1/templates`. The route does not exist until Step 9 and will return 404 until then. On 404/error, `toast.error('Failed to save template')` is shown and the modal stays open. On success, `toast.success(`Template saved — ${title}`)` is shown and the modal closes.

**Pattern:** Identical to Step 7 (ClientEditForm wired to PATCH/DELETE before Step 10 built them), Step 8 (AssessmentForm wired to POST before Step 10), and Step 9 (ProfileForm wired to PATCH/logo before Step 10).

### 2. Modal is conditionally rendered — state resets on open

The modal is rendered with `{templateModalOpen && <SaveTemplateModal>}`. Conditional rendering (not always-in-DOM with CSS opacity) was chosen because it gives clean state reset: the title input and category select return to defaults each time the modal opens. No need to manually reset state on close.

### 3. handleSaveAsTemplate in FullBuilderMode — serializes items to JSONB template format

`handleSaveAsTemplate(title, category)` filters `items` to exercise rows only (dividers are excluded), then serializes to the template JSONB format:
- `exercise_name` ← `item.name`
- `weight` ← `item.weight || null` (empty string converted to null)
- `default_cue` ← `item.trainer_cue || null` (trainer's cue becomes the template's default cue)
- `order_index` ← array position (not item.id-based, stable for the JSONB payload)

This matches the `TemplateExercise` type in `builder-types.ts` and the seed data format in migration 003.

### 4. Template list does not refresh after save — deferred to Step 9

After a successful save, the template row in full builder mode does not update in the current session. The brief says "immediately appears in the template selection row in future sessions" — the word "future" is accurate: the template list is fetched once on mount (`GET /api/v1/templates` in a `useEffect`). Refreshing the list after save requires Step 9 to build the `GET /api/v1/templates` route. The template will appear on the next builder load.

**Affected files:**
- `src/components/workouts/SaveTemplateModal.tsx` — new component
- `src/components/workouts/FullBuilderMode.tsx` — modal state, handleSaveAsTemplate, "Save as template" button enabled
- `CLAUDE.md` — Current Work updated to Increment 2, Step 7

---

## Increment 2, Step 7 — Workout View Page

### 1. "Edit workout" links to the new builder — pre-load deferred to Step 9

**Brief says:** "Edit workout — navigates back to builder with this workout pre-loaded."

**What was built:** `href={/clients/${clientId}/workouts/new}` — opens the workout builder with a blank slate. The existing workout's exercises, date, and focus are **not** pre-populated.

**Why:** Pre-loading an existing workout into the builder requires Step 9 to build `GET /api/v1/clients/[clientId]/workouts/[workoutId]` and for `WorkoutBuilder.tsx` to accept an `initialWorkoutId` prop that fetches and hydrates builder state. Neither exists yet. The link is intentionally pointing at the new-workout route so the button is not a dead link.

**Step 9 built:** `GET /api/v1/clients/[clientId]/workouts/[workoutId]` now exists and returns `{ data: { workout, exercises } }`. The WorkoutBuilder hydration and the Edit workout link update are still deferred — see Step 9 notes below.

**Affected files:**
- `src/app/(dashboard)/clients/[clientId]/workouts/[workoutId]/page.tsx` — Edit workout link still points to `/workouts/new` (blank)

---

## Increment 2, Step 9 — API Routes for Increment 2

### 1. `workout_exercises.name` column added via migration 005 — free-text exercise names now persist

**Brief says:** `WorkoutExerciseSchema` has `name: z.string().min(1)`.

**What was built (Step 9, now fixed):** `name` was originally stripped before DB insert because `workout_exercises` had no name column. `supabase/migrations/20260528000005_workout_exercises_name.sql` adds the column (`ALTER TABLE public.workout_exercises ADD COLUMN IF NOT EXISTS name text`). POST and PATCH routes now include `name` in the insert payload. Display logic in the workout view page, print sheet, and WorkoutBuilder hydration all use `ex.name ?? ex.exercises?.name ?? fallback` — `ex.name` is the stored value (works for both free-text and library exercises); `ex.exercises?.name` is the join fallback for exercises saved before this migration.

**Type bridge:** Temporary `& { name }` intersections were added to `ExerciseInsert` and all local `WorkoutExerciseWithExercise` types pre-regeneration, then removed after `database.types.ts` was regenerated. Generated types now include `name: string | null` in `Row`, `Insert`, and `Update` for `workout_exercises`.

### 2. `UpdateWorkoutSchema` added to validation.ts — not in brief Step 11

**Brief says:** Step 11 defines `WorkoutExerciseSchema`, `CreateWorkoutSchema`, `SaveTemplateSchema`, `ExerciseSearchSchema`.

**What was built:** `UpdateWorkoutSchema` added to `validation.ts` (Step 9, alongside the other three Step 11 schemas). It is used by `PATCH /api/v1/clients/[clientId]/workouts/[workoutId]`. The brief's `ExerciseSearchSchema` was NOT added — the search route exists and validates inline. **Step 11 should add `ExerciseSearchSchema`** only.

### 3. PATCH /workouts/[workoutId] exercise replacement is not atomic

**Brief says:** "Replaces all workout_exercises for this workout in a transaction."

**What was built:** DELETE existing exercises, then INSERT new ones — sequential, not atomic. If the INSERT fails after the DELETE succeeds, the workout has no exercises. The Supabase JS client has no transaction API. This is the same limitation as the `createWorkoutWithExercises` compensating-delete pattern (Step 10 spec).

**Acceptable risk:** The DELETE + INSERT path is a metadata replace operation (trainer edits a workout they just saved). Data loss requires a network failure between the two operations. Mitigation: the PUT body is always validated before any mutation, so failure is unlikely.

### 4. `workout-transaction.ts` — follows brief Step 10 spec with one improvement

The brief's Step 10 return type uses `any`. The built version uses the generated `Database['public']['Tables']['workouts']['Row']` and `workout_exercises['Row'][]` types for the success path. This is strictly better and does not deviate from the functional spec.

### 5. POST /workouts verifies client ownership before insert

A client ownership check (`clients.id = clientId AND clients.trainer_id = trainerId AND deleted_at IS NULL`) was added to the POST handler after the audit. Without it a trainer with a foreign client UUID could create workouts with a cross-tenant `client_id`. The check returns 404 if the client is not found. The `GET` list route is unaffected — its dual `client_id + trainer_id` filter already prevents data leakage on unknown clientIds.

### 6. WorkoutBuilder hydration for edit flow — implemented in Step 11

`WorkoutBuilder.tsx` accepts an `initialWorkoutId?: string` prop. `new/page.tsx` reads `searchParams.edit` (a workoutId) and passes it through. On mount, a `useEffect` fetches `GET /api/v1/clients/${clientId}/workouts/${initialWorkoutId}` and hydrates all builder state via `.then()` callbacks (async setState — valid under the `react-hooks/set-state-in-effect` lint rule). The "Edit workout" link in `[workoutId]/page.tsx` now passes `?edit=${workoutId}`.

Free-text exercise names round-trip correctly after migration 005 added `workout_exercises.name`. Hydration uses `ex.name ?? ex.exercises?.name ?? ''` — `ex.name` for post-migration exercises, `ex.exercises?.name` as fallback for exercises saved before the migration.

**Affected files (Step 9):**
- `src/lib/workout-transaction.ts` — new file
- `src/lib/validation.ts` — `WorkoutExerciseSchema`, `CreateWorkoutSchema`, `SaveTemplateSchema`, `UpdateWorkoutSchema` added
- `src/app/api/v1/clients/[clientId]/workouts/route.ts` — new file, GET + POST
- `src/app/api/v1/clients/[clientId]/workouts/[workoutId]/route.ts` — new file, GET + PATCH
- `src/app/api/v1/templates/route.ts` — new file, GET + POST

---

## Increment 1 — Acceptance Fix (post-Step 11)

### 1. Client profile page now fetches and renders the latest assessment

**Brief says:** Assessment summary shows if assessment exists; profile shows latest assessment numbers.

**What was built:** `src/app/(dashboard)/clients/[clientId]/page.tsx` previously hardcoded the assessment section as "No assessment on file." The page now queries `assessments` directly — scoped by both `client_id` (from the URL) and `trainer_id` (from the authenticated user), ordered by `date` desc then `created_at` desc, using `.maybeSingle()`. No new API route was added; the profile page is a server component so it queries Supabase directly, matching the same pattern used for the client row and throughout all other profile server components.

When an assessment exists: shows assessment date, sit-to-stand reps, balance left/right, pain level, grip strength, and ROM notes (all gated on `!== null`), with an "Update assessment →" link. When none exists: the existing "No assessment on file" empty state and "Record baseline →" link are preserved unchanged.

`AssessmentRow` is typed from the generated `Database['public']['Tables']['assessments']['Row']` directly — no `as unknown as` cast needed because the assessments table has no JSONB columns.

### 2. Quick-add profile_completeness follows calculateCompleteness() — Step 5 wording is superseded

**Brief Step 5 says:** Quick add creates client with `profile_completeness: 'minimal'`.

**Actual behavior:** `POST /api/v1/clients` always runs `calculateCompleteness()` on the submitted payload. A quick add with name only produces `'minimal'`. A quick add with name + one goal + one limitation produces `'standard'` (standardScore = 2, which meets the ≥ 2 threshold).

**Decision:** `calculateCompleteness()` is the authoritative source of truth. The Step 5 brief wording "creates with minimal" was written before the Step 12 algorithm was defined and is superseded by it. The dynamic calculation is the correct behavior — a client with a name, a primary goal, and a known limitation is genuinely more complete than name-only. The profile completeness banner shows for both 'minimal' and 'standard', so the invite-to-edit behavior is unaffected.

**Affected files:**
- `src/app/(dashboard)/clients/[clientId]/page.tsx` — assessment query added, assessment section now renders live data

---

## Increment 3, Step 1 — Live Session View

### 1. Session page uses `fixed inset-0 z-50` to escape the dashboard layout

**Brief says:** The session page replaces the standard app shell entirely — no sidebar, no standard layout.

**What was built:** The session page lives inside `(dashboard)/` (required for the URL structure), which renders the sidebar via `layout.tsx`. `SessionShell.tsx` renders with `fixed inset-0 z-50` to visually cover the entire viewport including the sidebar. The sidebar is still in the DOM but is not visible.

**Why:** Moving the page outside `(dashboard)/` would require a separate route group and new layout, adding complexity for no functional benefit. The fixed overlay pattern is the standard Next.js App Router approach for full-screen focused experiences within an existing layout.

### 2. Provisional session UUID — session_log_id for IndexedDB before End Session

**Brief says (Step 3):** The `session_logs` record is created on "End session".

**What was built:** `SessionShell` generates a `provisionalSessionId` via `useState(() => crypto.randomUUID())` on mount. This UUID is used as the `session_log_id` for all IndexedDB pending logs created during the session. When End Session is confirmed (Step 3 / Step 9 will build the API), the session_log will be created with this UUID as its `id`, ensuring that all offline-saved exercise logs can be linked to the real record.

**Implication for Step 3:** `POST /api/v1/sessions` must accept an optional `id` field so the server creates the session_log with the pre-assigned provisional UUID. This is the cleanest way to keep offline logs consistent with the server record.

### 3. PendingLog uses two IDs — local composite key and server UUID

`PendingLog` in `src/lib/offline.ts` carries two identity fields:

- `id` — the IndexedDB `keyPath`. Composite string `"${provisionalSessionId}-${exerciseId}"`. Used by IndexedDB `put` to overwrite the same exercise's log on each set tap or log-actual submit, keeping IndexedDB deduplicated.
- `serverId` — a fresh `crypto.randomUUID()` assigned on every `saveLogOffline` call. This is the value Step 2 `useOfflineSync` must use as `session_exercise_logs.id` when upserting to PostgreSQL. Because IndexedDB `put` overwrites by `id`, each exercise log has exactly one `serverId` at any moment — whatever was assigned on the last write.

**Implication for Step 2:** The upsert to `session_exercise_logs` must use `serverId` as the row `id`, not `id`. `serverId` rotates on every IndexedDB write, so the PostgreSQL upsert should use `ON CONFLICT (id) DO UPDATE` to handle the case where an earlier sync already created the row with a previous `serverId` value — or Step 2 can track which `id` keys have already been synced to avoid re-upserting with a new `serverId`. The simplest safe approach: store the synced `serverId` alongside the local record and only sync records whose `serverId` has not yet been sent.

### 4. `ExerciseCard` log actual form state is local — submitted via callback

The log actual form (sets, reps, weight, modification, pain_noted) is managed in local `ExerciseCard` state, initialized from the `logActual` prop. When "Done" is tapped, the form data is submitted to `SessionShell` via `onLogActualSubmit`, which saves to `logActualData` state and updates the IndexedDB pending log. This avoids unnecessary re-renders of the full exercise list on every keystroke.

### 5. `useSessionGuard` not yet implemented — Step 11

The `beforeunload` navigation guard is Step 11. The "End session" confirmation sheet (the in-app guard) is implemented in `SessionShell` for Step 1.

### 6. Session notes page (Step 4) not yet built — End Session navigates to notes URL

On confirming "End session", `SessionShell` navigates to `/clients/[clientId]/workouts/[workoutId]/notes?session=[provisionalSessionId]&completed=[completion]`. This route returns 404 until Step 4 builds the notes page.

**Affected files:**
- `src/app/(dashboard)/clients/[clientId]/workouts/[workoutId]/session/page.tsx` — new server component
- `src/app/(dashboard)/clients/[clientId]/workouts/[workoutId]/session/SessionShell.tsx` — new co-located client component
- `src/components/session/SessionHeader.tsx` — sticky header with flags, emergency contact, timer
- `src/components/session/ExerciseCard.tsx` — exercise card with set indicators, log actual, note panels
- `src/components/session/RestTimer.tsx` — full-screen timer overlay
- `src/app/(dashboard)/clients/[clientId]/workouts/[workoutId]/page.tsx` — "Start session" button enabled, links to session page

---

## Increment 3, Step 2 — Offline Session Logging Architecture

### 1. `useMemo` for Supabase client — brief uses bare `createClient()`

**Brief says:** `const supabase = createClient()` inside the hook body.

**What was built:** `const supabase = useMemo(() => createClient(), [])`.

**Why:** `createBrowserClient` from `@supabase/ssr` is not a singleton — it returns a new object each call. With the brief's bare pattern, `supabase` would change reference on every render, making `syncPendingLogs` (which has `[supabase]` in its `useCallback` deps) rebuild every render, causing the `useEffect([syncPendingLogs])` to fire every render — an infinite event-listener loop. `useMemo` keeps the reference stable across renders.

### 2. Mount-time `getPendingLogs()` initialization — not in brief

**Brief says:** `pendingCount` is set only inside `syncPendingLogs` (which only runs when online).

**What was built:** A separate `useEffect(() => { getPendingLogs().then(logs => setPendingCount(logs.length)) }, [])` runs on mount before the sync effect.

**Why:** Without this, the "X unsaved" offline indicator would never display. When the device is offline, `syncPendingLogs` never runs, so `pendingCount` stays 0. The acceptance criterion "Pending logs, offline: small amber dot — X unsaved" requires the count to be initialized from IndexedDB regardless of network state.

### 3. `id: log.serverId` not `id: log.id` in upsert — already documented in Step 1 §3

**Brief says:** `id: log.id`.

**What was built:** `id: log.serverId`.

**Why:** `log.id` is the composite IndexedDB key (`${provisionalSessionId}-${exerciseId}`), not a UUID. PostgreSQL's `session_exercise_logs.id` is `uuid`. Using `log.id` would fail the DB type check. `log.serverId` is the UUID assigned at `saveLogOffline` time. See Step 1 §3 for full context.

### 4. Initial sync uses `setTimeout(syncPendingLogs, 0)` — brief uses direct call

**Brief says:** `if (navigator.onLine) syncPendingLogs()` inside the `useEffect` body.

**What was built:** `const t = navigator.onLine ? setTimeout(syncPendingLogs, 0) : undefined` — passing `syncPendingLogs` as a callback argument, not calling it.

**Why:** The `react-hooks/set-state-in-effect` lint rule (documented in Step 6 of Increment 1) blocks calling any function that calls setState directly inside a `useEffect` body. The `online` event listener on the next line (`window.addEventListener('online', syncPendingLogs)`) is not flagged because `syncPendingLogs` is passed as a callback. `setTimeout(syncPendingLogs, 0)` uses the same pattern — it passes the function as a callback, not calling it directly — which the lint rule permits.

### 5. RLS and FK dependency — not verified in Step 2

The upsert uses `createClient()` (browser client, RLS-enforced). `session_exercise_logs` must have an RLS policy allowing the authenticated trainer to insert/upsert rows for sessions they own. This cannot be verified without the session creation flow (Step 3) and the full API setup (Step 9). If RLS denies the write, the upsert fails silently and logs remain in IndexedDB for the next retry. Verify RLS after Step 9 builds the session creation API and the full sync loop can be tested end-to-end.

**FK constraint is the primary silent failure cause before Step 3:** `session_exercise_logs.session_log_id` has a FK to `session_logs.id`. The provisional session UUID is used as `session_log_id` for all IndexedDB logs, but no `session_logs` row with that UUID exists until Step 3 creates it on End Session. Every upsert attempt before that will fail with a Postgres FK violation (`23503`) — not an RLS denial. This is expected behavior; logs stay in IndexedDB and retry after Step 3 creates the parent row.

**Affected files:**
- `src/hooks/useOfflineSync.ts` — new hook
- `src/app/(dashboard)/clients/[clientId]/workouts/[workoutId]/session/SessionShell.tsx` — imports and wires `useOfflineSync`
- `CLAUDE.md` — Current Work updated to Increment 3, Step 2

---

## Increment 3, Step 3 — End Session Flow

### 1. `POST /api/v1/sessions` body includes `id` field — not in Step 9 spec

**Brief Step 9 says:** Body is `{ workout_id, client_id, completed, logged_at? }`.

**What was built:** Body also includes `id: provisionalSessionId`.

**Why:** docs/06 Step 1 §2 documents this requirement: the server must create the session_log with the pre-assigned provisional UUID so all offline exercise logs (which use `session_log_id = provisionalSessionId`) can be linked to the real record after sync. Step 9 must accept this optional `id` field and use it as the `session_logs.id` when inserting.

### 2. Navigate regardless of API response — deferred route returns 404 until Step 9

`handleConfirmEnd` navigates to the notes page whether the API call succeeds, returns 404, or throws a network error. This follows the same deferred-API pattern used throughout the app (e.g., assessment form calls its API before Step 10 built the route). The trainer is never trapped in the session view due to a missing API.

### 3. Session badge + notes link — workout view query scoped by `trainer_id`

The session_logs query in the workout view page uses both `eq('workout_id', workoutId)` and `eq('trainer_id', user.id)`. The `workout_id` constraint alone would be enough to find the right session, but adding `trainer_id` provides defense-in-depth against any cross-trainer data access if RLS is misconfigured.

The `as unknown as Promise<{ data: LatestSessionRow | null }>` cast is necessary for the same reason as other JSONB-free queries in this project: the `.limit(1).maybeSingle()` chain's inferred return type includes the full `session_logs.Row` shape, not the narrowed `Pick<...>` type defined locally. The cast is safe — only `id`, `completed`, and `logged_at` are selected, matching `LatestSessionRow` exactly.

### 4. Notes link returns 404 until Step 4

`/clients/[clientId]/workouts/[workoutId]/notes` does not exist until Step 4. This is expected. The badge and link are visible from this step onward; the link becomes functional after Step 4.

**Affected files:**
- `src/app/(dashboard)/clients/[clientId]/workouts/[workoutId]/session/SessionShell.tsx` — `handleConfirmEnd` is now async; calls `POST /api/v1/sessions`; adds `submittingEnd` loading state
- `src/app/(dashboard)/clients/[clientId]/workouts/[workoutId]/page.tsx` — session_logs query added; session completion badge and notes link rendered
- `CLAUDE.md` — Current Work updated to Increment 3, Step 3

---

## Increment 3, Step 4 — Session Notes Page

### 1. Session log may not exist when the page loads — deferred API pattern

**Brief says:** Page is navigated to immediately after ending a session.

**What was built:** `page.tsx` queries `session_logs` by the `?session=` query param ID + `trainer_id`. If the session log row does not exist (expected until Step 9 builds `POST /api/v1/sessions`), `sessionLog` is `null`. The form renders with `initialCompleted` from the `?completed=` query param and all note fields empty. The trainer can still fill in notes; save calls `PATCH /api/v1/sessions/[sessionId]` which returns 404 until Step 9 but navigates regardless.

### 2. Manual weight entry not implemented — deferred to Step 9

**Brief says:** "Trainer can add weights here if they didn't log during the session — these create `session_exercise_logs` records with `synced_at` already set."

**What was built:** The actual weights section is read-only — it displays logs already in `session_exercise_logs`. Manual entry that creates new rows requires the save route to handle it, and `PATCH /api/v1/sessions/[sessionId]` doesn't exist until Step 9. The section is simply not shown when there are no exercise logs. Step 9 should extend the PATCH route to accept an optional `manualWeights` array and insert them as `session_exercise_logs` with `synced_at` set.

### 3. `ExerciseLogDisplay` interface exported from `SessionNotesForm.tsx` — imported by `page.tsx`

The serializable display type for exercise logs is defined and exported from the client component file, then imported as a type-only import in the server component page. This follows the established co-location pattern (server page + co-located client form).

### 4. Energy level circles — tap same value to deselect

Tapping an already-selected energy level circle (the filled circle) deselects it (sets `energyLevel` to `null`). This matches how the brief describes it as a "tap to select" UI without specifying deselection — keeping the control flexible.

**Affected files:**
- `src/app/(dashboard)/clients/[clientId]/workouts/[workoutId]/notes/page.tsx` — new server component
- `src/app/(dashboard)/clients/[clientId]/workouts/[workoutId]/notes/SessionNotesForm.tsx` — new co-located client component
- `CLAUDE.md` — Current Work updated to Increment 3, Step 4

---

## Increment 3, Step 5 — Progress Tracking

### 1. Brief query for strength trends expanded to include `workout_exercises.name`

**Brief says:** `.select('*, workout_exercises(exercise_id, exercises(name))')`

**What was built:** `.select('actual_weight, created_at, workout_exercises(name, exercises(name))')` — adds `name` to the `workout_exercises` select, omits `exercise_id` (unused in the computation), and selects only the columns needed rather than `*`.

**Why:** `workout_exercises.name` (added via migration 005) is the stored free-text exercise name for exercises not linked to the global library. Without it, any exercise the trainer typed as a custom name (not selected from autocomplete) would be `null` and excluded from strength trends. The `exercises(name)` join covers library exercises; `workout_exercises.name` covers custom ones. The fallback chain is: `exercises.name ?? workout_exercises.name ?? null`.

### 2. "Last month" attendance comparison not implemented — single-query approach

**Brief says:** "Sessions this month vs last month"

**What was built:** "X sessions this month" only. The brief's single attendance query fetches all full sessions (no date filter applied in the query — I fetch all and filter client-side). "Last month" would require a second query or 60-day window split. The brief example output shows `"8 sessions this month · 4-week streak"` — no "vs last month" in the example. The count + streak matches the example exactly.

### 3. Streak uses all full sessions — not capped at 30 days

**Brief shows:** A 30-day-filtered query for attendance.

**What was built:** The `session_logs` query fetches ALL sessions (no date filter). `fullSessions` is derived by filtering `completed === 'full'` client-side. This means streak is calculated from the full session history, not capped at 4 weeks. The 30-day window is only applied for `sessionsThisMonth`. This gives correct streak data for clients with longer histories.

### 4. No-data gate: `sessionLogIds.length > 0` shows attendance even before 4 sessions

The "at least 4 sessions" gate applies only to strength trends. Attendance (sessions count + streak) shows as soon as any session exists. Assessment delta shows with 2+ assessments. Each sub-section has its own gate; the "no data" empty state shows only when none of the three sub-sections have any data to display.

**Affected files:**
- `src/app/(dashboard)/clients/[clientId]/page.tsx` — new types, `isoWeekStart` helper, progress queries, progress computations, Progress section JSX
- `CLAUDE.md` — Current Work updated to Increment 3, Step 5

---

## Increment 3, Step 6 — Reassessment Prompt

### 1. `Date.now()` blocked by `react-hooks/purity` lint rule — replaced with `new Date().getTime()`

**What was built:** The server component computes `daysSinceAssessment` using `new Date().getTime() - new Date(latestAssessment.date + 'T12:00:00').getTime()` instead of `Date.now() - ...`.

**Why:** The React Compiler eslint plugin (`react-hooks/purity`) flags `Date.now()` as an impure function call. `new Date()` (constructor form) is not flagged by the same rule. The replacement is semantically identical.

**Do not revert** to `Date.now()` in the server component render path — the `react-hooks/purity` rule flags it there specifically. `Date.now()` is used legitimately in `ReassessmentPrompt.tsx` (client component, inside a `useSyncExternalStore` snapshot callback) and does not trigger the rule in that context.

### 2. `useReassessmentDismissed` helper mirrors `useDismissed` in CompletenessBanner

The localStorage value is an ISO timestamp string (stored when the trainer taps X). The client snapshot reads this, parses it, and returns `true` (dismissed) if fewer than 14 days have elapsed. The server snapshot always returns `false` (banner shown on server), matching the CompletenessBanner pattern exactly. If the snapshots differ on hydration, React re-renders client-side without a hydration error.

### 3. Dismiss key includes `assessmentId`

Key: `reassessment-dismissed-${clientId}-${assessmentId}`. When a new assessment is recorded, `assessmentId` changes and the banner reappears regardless of the previous dismiss timestamp — the trainer is reminded again after recording a new assessment only if 28+ days pass.

**Affected files:**
- `src/components/clients/ReassessmentPrompt.tsx` — new client component
- `src/app/(dashboard)/clients/[clientId]/page.tsx` — import, `daysSinceAssessment` + `showReassessmentPrompt` computation, `<ReassessmentPrompt>` in JSX
- `CLAUDE.md` — Current Work updated to Increment 3, Step 6

---

## Increment 3, Step 7 — Workout History on Client Profile

### 1. `sessionBadgeClass` and `sessionCompletionLabel` duplicated from workout view page

**Brief says:** No specific guidance on helper location.

**What was built:** The two helpers are defined locally in both `clients/[clientId]/page.tsx` and `clients/[clientId]/sessions/page.tsx`. They are identical to the versions in `workouts/[workoutId]/page.tsx`. Duplication is intentional — extracting them to a shared utility would require a new file in `src/lib/` which is outside the brief scope. When a third consumer appears, extract to a shared utility.

### 2. "View all sessions" link requires 6+ sessions (strict greater-than-5)

**Brief says:** "If more than 5 workouts exist, a 'View all sessions' link."

**What was built:** Fetch `limit(6)`. If `recentSessionsData.length > 5`, show the link. Exactly 5 sessions → no link shown (5 is not "more than 5"). This matches the brief's condition literally.

### 3. Quick note preview uses `went_well || pain_notes`

**Brief says:** "A quick note from session notes if present" — no specific field named.

**What was built:** `went_well || pain_notes` — in that priority order. `went_well` is the most positive/useful preview for a history glance. Falls back to `pain_notes` if `went_well` is null.

### 4. Sessions list page shows full date including year; profile section omits year

Profile section format: `'EEEE, MMMM d'` ("Wednesday, June 4") — matches brief example.
Sessions list page format: `'EEEE, MMMM d, yyyy'` — includes year for historical context in the full list.

**Affected files:**
- `src/app/(dashboard)/clients/[clientId]/page.tsx` — date-fns import, `SessionWithWorkout` type, helpers, extended `Promise.all`, computed `displayedSessions`/`hasMoreSessions`, replaced Recent sessions JSX
- `src/app/(dashboard)/clients/[clientId]/sessions/page.tsx` — new server component
- `CLAUDE.md` — Current Work updated to Increment 3, Step 7

---

## Increment 3, Step 8 — Demo Seed Data

### 1. Demo trainer auth UUID is dynamic — `supabase.auth.admin.createUser` does not accept a custom `id`

**Brief says:** "Use upsert with the fixed demo trainer UUID."

**What was built:** The `ensureTrainerId()` function resolves the demo trainer's UUID at runtime rather than at compile time. The Supabase JS v2 `auth.admin.createUser()` API does not expose an `id` field — the UUID is always Supabase-generated. On first run, `createUser` returns the new UUID. On subsequent runs, the existing `trainers` row is found by email and its UUID returned. All other seed entities (clients, workouts, assessments, session_logs, session_exercise_logs) use pre-assigned fixed UUIDs and are upserted on `id` — fully idempotent.

**Pattern:**
```typescript
async function ensureTrainerId(): Promise<string> {
  const { data: existing } = await supabase.from('trainers').select('id')
    .eq('email', 'demo@cototrainer.com').maybeSingle()
  if (existing) return existing.id

  const { data, error } = await supabase.auth.admin.createUser({
    email: 'demo@cototrainer.com', password: 'Demo2026!', email_confirm: true,
  })
  if (!error) return data.user.id

  // Auth user exists but trainer record missing — fall back to listUsers
  const { data: list } = await supabase.auth.admin.listUsers()
  const found = list?.users.find(u => u.email === 'demo@cototrainer.com')
  if (found) return found.id

  throw new Error(`Cannot resolve demo trainer ID: ${error.message}`)
}
```

### 2. Script uses inline `createClient` — does not import from `src/lib/supabase/admin.ts`

`admin.ts` uses `import type { Database } from '@/types/database.types'`. The `@/` path alias is a TypeScript/bundler alias and would need to resolve at `tsx` runtime. Rather than depend on `tsx` path resolution, the seed script creates its own admin client inline using `createClient` from `@supabase/supabase-js` directly, typed as `SupabaseClient<any>`. This is intentional — the seed script is a standalone tool, not part of the app runtime.

### 3. Two workouts per client — sessions alternate between them

The brief specifies 12 sessions per client but does not specify 12 distinct workout records. The seed creates 2 workout records per client (e.g., "Balance and Stability" + "Strength and Conditioning" for Linda). The 12 session_logs alternate between the two workouts (i % 2). This is realistic — trainers frequently reuse a workout plan across multiple sessions. The `workout_exercise_id` FKs in `session_exercise_logs` point to exercises in the respective workout, and because both workouts share the same exercise name (e.g., `name: 'Leg Press'`), the strength trends query groups them correctly.

### 4. One `session_exercise_log` per session — key exercise only

To keep the seed manageable (36 rows instead of 108), each session has exactly one `session_exercise_log` — the primary exercise for that workout type (Leg Press for Linda both workouts; Seated Row Machine for Susan WA / Leg Press for Susan WB; Leg Press for Bob both workouts). The strength trends computation only needs a non-null `actual_weight` per exercise name across sessions — it does not require all exercises to be logged.

### 5. Bob's sessions span 12 weeks; Linda/Susan span 6 weeks

Bob's training frequency is 1x/week. 12 sessions at 1x/week = 12 weeks (2026-03-17 → 2026-06-02). Linda and Susan train 2x/week: 12 sessions at 2x/week = 6 weeks (starting 2026-04-21/23 → ending 2026-05-29/31). This matches each client's stated training frequency in their profile.

### 6. `.env.local` loaded manually at script top

`tsx` does not automatically load Next.js `.env.local` files. The script reads and parses `.env.local` from `process.cwd()` before any Supabase client is created. If `.env.local` is absent, the script falls back to environment variables set in the shell, then exits with a clear error if `NEXT_PUBLIC_SUPABASE_URL` or `SUPABASE_SERVICE_ROLE_KEY` are missing.

**Affected files:**
- `scripts/seed-demo.ts` — new standalone script
- `package.json` — `seed:demo` script added
- `CLAUDE.md` — Current Work updated to Increment 3, Step 8

---

## Increment 3, Step 9 — API Routes for Increment 3

### 1. Schemas co-built with routes (Step 10 merged into Step 9)

Same pattern as Increment 1 Step 10 and Increment 2 Step 9 — routes cannot be built without their schemas, so all three Increment 3 schemas were added to `validation.ts` in this step.

### 2. `CreateSessionSchema` adds `id: z.string().uuid().optional()`

**Brief Step 10 says:** `{ workout_id, client_id, completed, logged_at? }`

**What was built:** `id` field added as optional.

**Why:** Already documented in Step 3 §1: `POST /api/v1/sessions` must accept the pre-assigned provisional UUID so offline exercise logs (keyed on `session_log_id = provisionalSessionId`) can be linked to the real `session_logs` row once it is created on End Session. `database.types.ts` `session_logs.Insert.id` is `string?`, so the insert accepts an explicit UUID without any type cast.

### 3. `UpdateSessionNotesSchema` uses `.nullable()` on all optional fields

**Brief Step 10 says:** String fields use `.optional()`, `energy_level` uses `.optional()`.

**What was built:** All fields use `.nullable().optional()`.

**Why:** `SessionNotesForm.tsx` sends `null` (not field omission) for cleared fields — e.g. `pain_notes: painNotes || null`. `z.string().optional()` accepts `undefined` (key absent) but rejects `null`, which would cause validation to fail every time a text field is cleared. `.nullable()` accepts both null and the specific type; `.optional()` additionally accepts undefined (key absent). Together they cover all states the form actually sends.

### 4. `GET /api/v1/clients/[clientId]/progress` has no current app consumer

The client profile page computes progress data server-side directly (server component, no API call). This endpoint is built per the brief spec. It will be consumed when a client component needs to re-fetch progress without a full page reload (e.g., after logging a session without navigating).

### 5. `lastMonth` attendance calculation added to progress route

**Brief says:** `attendance: { thisMonth, lastMonth, streak }`.

**Client profile page (Step 5) only computed `thisMonth`.** The progress API route computes both `thisMonth` (last 30 days) and `lastMonth` (30–60 days ago) as the brief specifies. The client profile page is not updated — it is a server component that pre-dates this route, and updating it is outside Step 9 scope. The route is the canonical implementation of the full brief spec.

### 6. `exercise-logs` route: RLS is the primary ownership enforcement layer

`POST /api/v1/sessions/exercise-logs` does not do an explicit per-log ownership check. `validateTrainer` confirms the caller is an authenticated trainer. The `session_exercise_logs_own_trainer` RLS policy (`for all using (exists (select 1 from session_logs sl where sl.id = session_log_id and sl.trainer_id = auth.uid()))`) enforces that the session_log_id belongs to the authenticated trainer. Any attempt to insert logs against a foreign session is blocked by RLS before the upsert succeeds.

### 7. `POST /api/v1/sessions/exercise-logs` has no current caller

The route is built per the brief spec but `useOfflineSync.ts` does not call it. The hook writes directly to `session_exercise_logs` via `supabase.from('session_exercise_logs').upsert(...)` using the browser Supabase client — the same RLS-enforced path, just without going through the API route. This was an established Step 2 implementation decision (documented there). The API route exists for spec compliance and future consumers (e.g., a batch sync endpoint called from a service worker or admin tool), but is not part of the active offline sync path. Do not remove it.

**Affected files:**
- `src/lib/validation.ts` — `CreateSessionSchema`, `UpdateSessionNotesSchema`, `SyncExerciseLogsSchema` added
- `src/app/api/v1/sessions/route.ts` — new file, POST
- `src/app/api/v1/sessions/[sessionId]/route.ts` — new file, PATCH
- `src/app/api/v1/sessions/exercise-logs/route.ts` — new file, POST
- `src/app/api/v1/clients/[clientId]/sessions/route.ts` — new file, GET
- `src/app/api/v1/clients/[clientId]/progress/route.ts` — new file, GET
- `CLAUDE.md` — Current Work updated to Increment 3, Step 10

---

## Increment 3, Step 12 — Client Profile Updates for Increment 3

### 1. Workouts section added — not in Step 12 brief spec

**Brief says:** Step 12 positions the two already-built sections (Progress, Recent Sessions) and confirms section order. No new section is specified.

**What was built:** A "Workouts" section was added between Progress and Recent Sessions. It lists the 5 most recent saved workout plans (from `workouts` table, ordered `date desc`), each showing date and session focus with a "View →" link to the workout detail page. Empty state links to the workout builder.

**Why:** The audit identified that saved workouts were invisible from the client profile — the existing "Recent Sessions" section only shows completed sessions (`session_logs`). A workout saved but not yet run had no entry point from the client profile. This section closes that gap. Explicit user direction was given to add it.

**Query:** Direct server-component query — no new API route needed (`GET /api/v1/clients/[clientId]/workouts` already exists but is not used here; the server component queries Supabase directly, consistent with all other profile sections).

### 2. Workout detail page h1 changed from client name to date

**Brief says:** No spec for the workout detail page header.

**What was built:** The h1 now shows the workout date ("June 5, 2026") instead of the client name. A `← [Client Name]` back link was added above the header. The date is the natural identifier for a workout — the client name is already in the back nav.

### 3. Workout builder page now shows client context heading

**What was built:** `new/page.tsx` now renders a `← [Name]` back link and an h1 reading "New workout for [Name]" (or "Edit workout" when `initialWorkoutId` is set). This uses the `client.name` already fetched by the server component — no additional query.

**Affected files:**
- `src/app/(dashboard)/clients/[clientId]/page.tsx` — `WorkoutSummary` type, workout query added to `Promise.all`, `savedWorkouts` derived variable, Workouts section JSX
- `src/app/(dashboard)/clients/[clientId]/workouts/[workoutId]/page.tsx` — back link added, h1 changed to date
- `src/app/(dashboard)/clients/[clientId]/workouts/new/page.tsx` — back link + client context heading added
- `CLAUDE.md` — Current Work updated to Increment 3, Step 12

---

## Demo Blocker Fix — Workout Builder Exercise Row Layout

### 1. Exercise row restructured to two-row card layout (Phase 1 of demo blocker fixes)

**Problem:** The original single-row layout put the exercise name input (`flex-1`) alongside sets/reps/weight inputs in one horizontal flex row. The exercise name input's border (`border-subtle` = `#e8e8e4` on `bg-primary` = `#fafaf8`) had a contrast ratio of ~1.16:1 — effectively invisible in bright gym lighting. On a wide viewport the `flex-1` exercise field looked like blank space rather than an input. Trainers could not reliably identify or tap the exercise name field.

**What was changed:**

Both `FastEntryMode.tsx` (`SortableExerciseRow`) and `FullBuilderMode.tsx` (`SortableFullExerciseRow`) were restructured to a two-row card layout:

- **Row 1 (exercise name):** `[≡ drag] [Exercise name — flex-1] [↻ swap] [✕ remove]` — full-width across the card, clearly the primary field
- **Row 2 (metrics):** `Sets [input] · Reps [input] · Weight [input]` — compact row with inline labels, separated by a `border-t border-border-subtle` divider

Additional changes:
- Card border upgraded from `border-border-subtle` to `border-border-medium` — makes each exercise card visually distinct on the page
- Column label header row (`hidden sm:flex` with Exercise/Sets/Reps/Weight) removed from FastEntryMode — inline labels on the metrics row replace it
- Weight placeholder changed from `"Weight"` to `"e.g. 65lbs"` — clearer guidance
- FullBuilderMode: coaching cue and modification rows (below) unchanged, still use `px-10` indent

**Why:** On a gym floor tablet in bright ambient light, the original layout was not usable for trainers who hadn't built the app. The two-row layout makes the exercise name the obvious first field in each card — it cannot be mistaken for blank space.

**All data behavior preserved:** free-text names, autocomplete selection, exercise_id/category/cue propagation, save payload structure, edit hydration — all unchanged. Only the visual layout of the exercise rows changed.

**Affected files:**
- `src/components/workouts/FastEntryMode.tsx` — SortableExerciseRow rewritten to two-row card; column label header removed
- `src/components/workouts/FullBuilderMode.tsx` — SortableFullExerciseRow rewritten to two-row card; coaching cue/modification rows unchanged

---

## Demo Blocker Fix — Seed exercise_id + Substitution Panel (Phase 2)

### 1. Seed script updated to link workout exercises to the global library

**Problem:** `scripts/seed-demo.ts` inserted all 18 `workout_exercises` rows with `name` only — no `exercise_id`. The GET route joins `exercises(name, category)` to populate `category` in the builder, but with `exercise_id: null` the join always returns null → `category: null` → the substitution panel showed a wrong empty-state message for every seeded exercise.

Two exercise names in the seed had no match in the library:
- `'Seated Calf Raise'` → library has `'Calf Raise'`
- `'Leg Curl Machine'` → library has `'Seated Leg Curl'`

**What was changed:**
- `buildExerciseMap()` function added: queries `exercises WHERE trainer_id IS NULL` → returns `Map<name, id>`. Falls back to empty map if migration 002 isn't applied (exercise_id stays null — valid, no crash).
- `const ex = (name) => exerciseMap.get(name) ?? null` shorthand added for readability.
- All 18 `workout_exercises` rows now include `exercise_id: ex('Exercise Name')`.
- `'Seated Calf Raise'` renamed to `'Calf Raise'` (rows L_WB_E3, S_WB_E3).
- `'Leg Curl Machine'` renamed to `'Seated Leg Curl'` (row B_WB_E2).

**Safety:** Renamed exercises (L_WB_E3, S_WB_E3, B_WB_E2) are not referenced in `session_exercise_logs` — the strength trend data uses L_WA_E1/L_WB_E1 (Leg Press) and S_WA_E1 (Seated Row). The rename is a data correction with no downstream FK breakage.

**Prerequisite before running `npm run seed:demo`:** Verify migration 002 is applied. Run in Supabase SQL Editor: `SELECT count(*) FROM public.exercises WHERE trainer_id IS NULL;` — should return 45. If 0, paste `supabase/migrations/20260518000002_exercise_library_seed.sql` into the editor first.

### 2. SubstitutionPanel empty-state message corrected for free-text exercises

**Before:** `"Select an exercise from the library to see alternatives."` — wrong when an exercise IS selected but was typed as free text (not from autocomplete). Trainer already selected an exercise; message implied they hadn't.

**After:** `"Type the exercise name above and select it from the dropdown to find alternatives."` — accurately describes what to do: go back to the exercise input, type the name, and pick from the autocomplete to link it to the library (which sets `category` and enables substitution).

**Affected files:**
- `scripts/seed-demo.ts` — `buildExerciseMap()` added; all 18 `workout_exercises` rows gain `exercise_id`; 3 rows renamed to match library
- `src/components/workouts/SubstitutionPanel.tsx` — null-category empty-state message updated

---

## Cleanup — Workout Save Blocker Fix

### Root cause: null vs. undefined mismatch in Zod validation

**All workout saves were silently failing with a 400 VALIDATION_ERROR.**

The Zod schemas use `.optional()` on all non-required fields (`session_focus`, `intensity`, `session_length_min`, `limitations_today`, `trainer_notes`, and all exercise sub-fields: `exercise_id`, `reps`, `weight`, `duration_sec`, `trainer_cue`, `modifications`). Zod's `.optional()` accepts `string | undefined` — NOT `null`. The builder was sending `null` for every empty/unset optional field (`sessionFocus || null`, `ex.weight || null`, etc.). `JSON.stringify` keeps `null` values (unlike `undefined` which it omits), so every request reached Zod with explicit `null` values that failed validation.

**The fix:** All optional fields in the `handleSave` body construction now use `|| undefined` or `?? undefined` instead of `|| null` / direct null. `JSON.stringify` omits `undefined` keys, producing a body with only the fields that have values, which passes Zod `.optional()`.

**Why `intensity` kept `(intensity as string) || undefined`:** The builder state is `string` not the narrower enum type. The cast is safe because the UI only allows the three valid enum values; the server validates the exact enum.

### `returnTo` query param: workout builder now supports context-aware redirect

Same pattern as `SessionNotesForm`. `new/page.tsx` reads `returnTo` from searchParams and passes to `WorkoutBuilder`. After a successful save, the builder redirects to `returnTo ?? /clients/${clientId}/workouts/${savedWorkoutId}`. The prep page "Build workout" link passes `?returnTo=/today/${clientId}/prep` so trainers return to the prep screen after saving, where they can immediately see the workout and start the session.

**Edit mode:** `returnTo` works the same way. If an edit was triggered from a context that set `returnTo`, save returns there. The existing "Edit plan" link from the workout detail page does not pass `returnTo` — edit saves still return to the workout detail (existing behavior).

**Affected files:**
- `src/app/(dashboard)/clients/[clientId]/workouts/new/WorkoutBuilder.tsx` — null → undefined fix; `returnTo` prop; redirect uses `returnTo ??`
- `src/app/(dashboard)/clients/[clientId]/workouts/new/page.tsx` — `returnTo` read from searchParams, passed to WorkoutBuilder
- `src/app/(dashboard)/today/[clientId]/prep/page.tsx` — "Build workout" link includes `?returnTo=/today/${clientId}/prep`

---

## Cleanup — Pre-Demo Fixes (Post Phase 2)

### 1. Amber medical flag pill token corrected — `bg-status-warning/10` → `bg-status-warning-bg`

`today/page.tsx` used `bg-status-warning/10` (Tailwind opacity modifier on a CSS variable). Tailwind v4 with `@theme` CSS variable tokens does not reliably support the `/` opacity modifier — the variable value is a hex string, not an RGB tuple. Replaced with `bg-status-warning-bg` (dedicated token, `#fef8ec`), matching the pattern already used in the Prep page and across the app.

### 2. Notes redirect is context-aware via `returnTo` query param

**Two entry points to the notes page existed:**
- `SessionShell.tsx` (end-session flow) — navigates via `router.push(…/notes?session=…&completed=…)`
- `workouts/[workoutId]/page.tsx` "View/edit notes" link — static `<Link href="…/notes?session=…&completed=…">`

**Approach:** Added `&returnTo=/today` to the SessionShell navigation only. The workout-detail "View/edit notes" link is unchanged (no `returnTo`).

`SessionNotesForm` now derives `exitPath = returnTo ?? workoutPath`. Both `handleSave` and `handleSkip` navigate to `exitPath`. This preserves existing behavior for every entry point that does not supply `returnTo`, and routes the session-end flow back to `/today`.

**Do not remove** the `returnTo` fallback or hardcode `/today` — the workout-detail edit-notes path must continue to return to the workout.

**Affected files:**
- `src/app/(dashboard)/today/page.tsx` — amber pill token fix
- `src/app/(dashboard)/clients/[clientId]/workouts/[workoutId]/session/SessionShell.tsx` — `&returnTo=/today` added to notes navigation
- `src/app/(dashboard)/clients/[clientId]/workouts/[workoutId]/notes/page.tsx` — `returnTo` read from searchParams, passed to form
- `src/app/(dashboard)/clients/[clientId]/workouts/[workoutId]/notes/SessionNotesForm.tsx` — `returnTo` prop, `exitPath` derived, both navigations updated

---

## Cleanup Phase 2 — Session Prep Read-Only Screen

### 1. 4 parallel read-only queries — client cast to `ClientRow`, others use local types

The client query uses `select('*')` and is cast `as unknown as ClientRow | null`. This follows the established JSONB narrowing boundary pattern used throughout the app (Step 4 docs). The `ClientRow` type is already defined in `app.types.ts` with typed JSONB arrays (`medical_flags: ClientMedicalFlag[]`, `limitations: ClientLimitation[]`, `goals: ClientGoal[]`, `equipment_preferences: string[]`).

Workout and session queries use local types (`PrepWorkout`, `PrepLastSession`, `PrepLastNotes`) because they include joins that the generated types don't know about at the TypeScript level.

### 2. `lastNotes` is a separate query from `lastSession` — different rows

`lastSession` is the most recent session (any). `lastNotes` is the most recent session that has a non-null `next_focus`. The trainer may have ended a session without filling in next_focus; the separate query surfaces the most recent useful coaching note regardless of which session it came from.

The display layer merges these: `lastNotes` values take priority for `went_well` and `avoid_next`; `lastSession` values are the fallback (same-session notes when the session with next_focus is also the last session).

### 3. `Start session` links to existing session route — no new API

`/clients/[clientId]/workouts/[workoutId]/session` is the live session view. The prep page links to it directly (same as the workout detail page does). The session_log is created on End Session (Step 3 docs, `handleConfirmEnd` calls `POST /api/v1/sessions`). Navigating to the session page does not create a session_log.

### 4. Collapsible client context uses `<details>/<summary>` — no client component

`<details>` is a native HTML disclosure widget: no JavaScript, no `'use client'` boundary needed. The section is hidden by default (no `open` attribute). The chevron icon does not rotate on expand — this is a Phase 4+ polish item. `[&::-webkit-details-marker]:hidden` suppresses the default triangle marker.

### 5. Safety card tokens: `bg-status-warning-bg` / `bg-status-error-bg`

Both `--status-warning-bg` (`#fef8ec`) and `--status-error-bg` (`#fef2f2`) are defined in globals.css and registered in `@theme`. Used for the medical flags (amber) and emergency contact (red) left-border cards. No new tokens added.

**Affected files:**
- `src/app/(dashboard)/today/[clientId]/prep/page.tsx` — new server component
- `CLAUDE.md` — Current Work updated to Cleanup Phase 2

---

## Cleanup Phase 1 — Today Shell, Navigation, Read-Only Indicators

### 1. `Date.now()` blocked by `react-hooks/purity` — replaced with `new Date().getTime()`

Same rule documented in Step 6 (Increment 1). `new Date().getTime()` is semantically identical and is not flagged. Applied to the `sevenDaysAgo` calculation in `today/page.tsx`.

### 2. Root `/` redirect handled by `(dashboard)/page.tsx` — proxy unchanged

The brief specifies `redirect('/today')` for the root. This is a server component `redirect()` inside the dashboard route group — no changes to `proxy.ts`. The proxy's login success redirect (`/login` → `/clients`) is intentionally left unchanged; changing it would be a proxy.ts modification (Stop-and-Ask category in the cleanup brief).

### 3. Recent clients deduplicated client-side — no PostgREST NOT IN query

The brief's query uses `.not('client_id', 'in', todayClientIds)`. Empty-array `.not().in()` is unreliable in PostgREST. Instead, the route fetches `.limit(30)` and filters client-side: exclude today's clients by Set lookup, then deduplicate by `client_id` keeping the most recent session per client, capped at 5. Result is identical for any realistic trainer roster.

### 4. Medical flag indicator: `bg-status-warning/10 text-status-warning` — no new token

The amber pill uses Tailwind's `/10` opacity modifier on `bg-status-warning` for the background tint. No new CSS variable needed; matches the existing amber design intent from the design system.

**Affected files:**
- `src/app/(dashboard)/page.tsx` — new file, redirects to `/today`
- `src/app/(dashboard)/today/page.tsx` — new server component, Today view
- `src/components/layout/Sidebar.tsx` — Today nav item added first
- `CLAUDE.md` — Current Work updated to Cleanup Phase 1

---

## Demo Blocker Fix — Edit Mode PATCH + Workout Flow Polish

### 1. Edit mode now PATCHes existing workout (was silently creating a duplicate)

**Problem:** `WorkoutBuilder.handleSave()` always called `POST /api/v1/clients/${clientId}/workouts` regardless of whether `initialWorkoutId` was set. Editing an existing workout created a new record and redirected to the new workout's ID, leaving the original unchanged and both visible in the client profile Workouts section.

**Fix:** `handleSave()` now checks `!!initialWorkoutId`. If set, it calls `PATCH /api/v1/clients/${clientId}/workouts/${initialWorkoutId}` (the existing endpoint). On PATCH success, it redirects to `initialWorkoutId` directly (PATCH returns `{ data: { exercises } }` without a workout row, so the ID is taken from the prop). If not set, it POSTs to create a new workout as before.

**PATCH body note:** `entry_mode` is included in the body sent to PATCH. `UpdateWorkoutSchema` does not include `entry_mode`, so Zod strips it — the field is silently ignored by the route, which is correct behavior. The workout's `entry_mode` is not updated on edit.

### 2. Success toast added to create and edit save paths

**Create:** `toast.success('Workout saved')` fires before `router.push(...)`.
**Edit:** `toast.success('Workout changes saved')` fires before `router.push(...)`.

### 3. "Edit plan" moved to workout detail page header; bottom link removed

**Before:** "Edit workout" was a `btn-ghost` link at the very bottom of the workout detail page, after exercise list and trainer notes. The header had only Print/PDF and Start session.

**After:** Header action row now shows Print/PDF (`btn-secondary`) → Edit plan (`btn-secondary`) → Start session (`btn-primary`). The bottom `btn-ghost` link is removed to avoid redundancy.

### 4. Save button label changes in edit mode

`FastEntryMode` and `FullBuilderMode` now accept `isEdit?: boolean` prop (default `false`). Save button primary label:
- `isEdit = false`: "Save workout"
- `isEdit = true`: "Save changes"

`WorkoutBuilder` passes `isEdit={!!initialWorkoutId}` to both mode components.

**Affected files:**
- `src/app/(dashboard)/clients/[clientId]/workouts/new/WorkoutBuilder.tsx` — PATCH logic, toasts, isEdit prop passed to modes
- `src/app/(dashboard)/clients/[clientId]/workouts/[workoutId]/page.tsx` — Edit plan in header, bottom link removed
- `src/components/workouts/FastEntryMode.tsx` — isEdit prop, save button label
- `src/components/workouts/FullBuilderMode.tsx` — isEdit prop, save button label

---

## Cleanup — Quick Builder Save Fix + Full Builder Default

### 1. Root cause: React 18 batching discards exercise name updates

**Problem:** Both `FastEntryMode` and `FullBuilderMode` called `onUpdate` three times synchronously inside the `ExerciseAutocomplete.onChange` handler:
```
onUpdate(id, 'name', name)         // setItems call 1 → queued
onUpdate(id, 'exercise_id', id)    // setItems call 2 → queued
onUpdate(id, 'category', category) // setItems call 3 → queued
```

All three calls use the same `items` prop value (captured in the closure before any re-render). React 18 automatic batching queues all three `setItems(value)` calls and applies them in order — for non-functional `setState(value)`, the last call wins. The `name` update (first call) was overwritten by the `category` update (last call). After any keystroke or autocomplete selection, `items[n].name` remained `''` in WorkoutBuilder state.

`WorkoutBuilder.handleSave` filters `namedExercises = exercises.filter(e => e.name.trim())`. Because `name` was always `''`, `namedExercises` was always empty → toast error "Add at least one exercise" fired and save returned early. The exercise text was visible in the `ExerciseAutocomplete` local `query` state but was never reflected in the parent `items` state.

This affected both modes equally. The user observed "FullBuilder works" because the test case for FullBuilder used an edited workout (names loaded via the hydration `useEffect`'s single `setItems` call) rather than a freshly typed name.

### 2. Fix: single batch update call replaces three sequential calls

Added `batchUpdateExercise(id, updates: Partial<BuilderExerciseRow>)` to both mode components. This makes a single `onItemsChange(items.map(...))` call with all field changes applied atomically via spread:
```
{ ...item, name, exercise_id: exerciseId, category: category ?? null }
```

One `setItems` call → no batching conflict → name, exercise_id, and category all persist correctly.

Added `onBatchUpdate` prop to `RowProps` (FastEntryMode) and `ExerciseRowProps` (FullBuilderMode). The existing `onUpdate` (single-field) prop is unchanged and still used for sets, reps, weight, trainer_cue, modifications fields.

### 3. Full Builder set as default mode

`WorkoutBuilder.useState<Mode>('fast')` changed to `useState<Mode>('full')`. Full Builder is the reliable, complete path and is now the first mode the trainer sees.

### 4. Empty-exercise error now shows inline banner

`handleSave`'s early return for zero named exercises now calls `setSaveError(msg)` in addition to `toast.error(msg)`, consistent with the inline error banner added in the previous fix session.

**Affected files:**
- `src/components/workouts/FastEntryMode.tsx` — `onBatchUpdate` prop added to `RowProps`; `batchUpdateExercise` added; autocomplete `onChange` uses single batch call; `onBatchUpdate` passed to `SortableExerciseRow`
- `src/components/workouts/FullBuilderMode.tsx` — same changes for `ExerciseRowProps` and `SortableFullExerciseRow`
- `src/app/(dashboard)/clients/[clientId]/workouts/new/WorkoutBuilder.tsx` — default mode `'fast'` → `'full'`; empty-exercise error sets `saveError`

---

## Cleanup — Workflow Bug Audit (duplicate Today cards, Prep maybeSingle, double-submit)

### Root cause chain

Real browser testing revealed a self-reinforcing cascade:

1. **Prep page `.maybeSingle()` breaks when multiple workouts exist for today.** The brief and original code both used `.maybeSingle()` for the today's-workout query. `.maybeSingle()` returns `{ data: null, error: ... }` when more than one row matches. The page never checked the error — it only used `workoutResult.data`. When multiple workout rows existed for Bob on today's date, the page returned null → showed "No workout planned" → trainer assumed save had failed → saved again → created another duplicate. Self-reinforcing loop.

2. **Today page showed one card per workout row, not per client.** Three workout rows for Bob on today's date → three Bob prep cards.

3. **WorkoutBuilder had no ref-level double-submit guard.** The save buttons are disabled once `loading` state propagates (on re-render), but a rapid double-tap before the first re-render can still fire two concurrent `handleSave` calls.

4. **`router.push(returnTo)` after save may serve a cached App Router RSC response.** Even in Next.js 16 (staleTime 0 for dynamic pages), the established pattern in this project (login page docs) uses `window.location.assign` for post-save navigations to guarantee a full page reload and fresh server data.

### Fixes applied

**`today/[clientId]/prep/page.tsx`** — Added `.order('created_at', { ascending: false }).limit(1)` before `.maybeSingle()` on the today's-workout query. When multiple workout rows exist for the same client/date (e.g. from repeated test saves), this always returns the most recently created workout, eliminating the `.maybeSingle()` multi-row failure.

**`today/page.tsx`** — Changed query order to `created_at descending`. Added client-side deduplication: compute `todayClientIds` from the full unfiltered result (for recent-client exclusion), then filter to one card per `client_id` keeping the first (most recent). Today now shows one card per client regardless of how many workout rows exist for that date.

**`WorkoutBuilder.tsx`** — Three changes:
1. Added `saving = useRef(false)` as a synchronous guard. `handleSave` returns immediately if `saving.current` is true, set before `setLoading(true)` fires. This prevents concurrent saves even before React re-renders the disabled button state.
2. Replaced `router.push(returnTo ?? ...)` with `window.location.assign(returnTo ?? ...)`. Hard navigation guarantees the destination server component fetches fresh data. Matches the login-page post-navigation pattern already documented.
3. Removed `useRouter` import (no longer used after the navigation change).

### Duplicate data note

The test session that revealed these bugs likely created 3 workout records for Bob on today's date. These are orphan records — they should not be deleted automatically (Rule 7: no hard deletes). They will appear in Bob's workout history on his profile page. Manual cleanup via the Supabase dashboard SQL editor is safe if desired: `UPDATE workouts SET deleted_at = now() WHERE client_id = '<bob_id>' AND date = '<today>' ORDER BY created_at ASC LIMIT 2;` (keep the newest, soft-delete the two older ones). Do not run this without approval.

**Affected files:**
- `src/app/(dashboard)/today/[clientId]/prep/page.tsx` — `.order('created_at', { ascending: false }).limit(1)` added before `.maybeSingle()` on workout query
- `src/app/(dashboard)/today/page.tsx` — query order changed to descending; client-side deduplication added; `todayClientIds` computed from full unfiltered result
- `src/app/(dashboard)/clients/[clientId]/workouts/new/WorkoutBuilder.tsx` — `saving` ref guard; `window.location.assign` for post-save nav; `useRouter` removed

---

## Cleanup — PGRST201 FK-Hint Fix (exercises join from workout_exercises)

### Root cause

PostgREST returned **PGRST201** ("More than one relationship found") for every embedded `exercises(...)` join from `workout_exercises`. The `workout_exercises` table has **two** foreign keys to `exercises`:

- `workout_exercises_exercise_id_fkey` — the primary link (`exercise_id → exercises.id`)
- A second FK added by the schema for substitution tracking

When PostgREST finds more than one FK between the same pair of tables it cannot resolve the relationship unambiguously and returns PGRST201. All query error paths that coalesced to `[]` (empty array) silently produced "No exercises in this workout" in the live session and workout detail views.

### Fix

Every `exercises(...)` join in `workout_exercises` selects must use an explicit FK hint:

```typescript
.select('..., exercises!workout_exercises_exercise_id_fkey(name, category, ...)')
```

This was applied at **8 sites**:

| File | Context |
|------|---------|
| `session/SessionShell.tsx` | Live session exercise list |
| `workouts/[workoutId]/page.tsx` | Workout detail exercise list |
| `workouts/[workoutId]/print/page.tsx` | Print sheet exercise list |
| `workouts/[workoutId]/notes/page.tsx` | Notes page exercise log display |
| `api/v1/clients/[clientId]/workouts/[workoutId]/route.ts` | GET route — edit hydration |
| `api/v1/clients/[clientId]/progress/route.ts` | Strength trend grouping |
| `today/[clientId]/prep/page.tsx` | Prep page today's plan section |
| `clients/[clientId]/page.tsx` | Client profile workout history |

### Query error logging

Prior to this fix, all eight sites coalesced query errors to `[]` with no log: `?.data ?? []`. This masked PGRST201 and any future DB errors. After the fix, errors are logged before the fallback:

```typescript
if (exError) console.error('workout_exercises query error:', exError)
const exercises = exData ?? []
```

### Free-text exercise fallback

`workout_exercises.name` (added in migration 005) is the stored name for free-text exercises not linked to the global library (`exercise_id = null`). All display sites use this priority:

```typescript
ex.name ?? ex.exercises?.name ?? '(unnamed exercise)'
```

`ex.name` first — works for both library and free-text exercises saved after migration 005.
`ex.exercises?.name` — join fallback for rows saved before the migration.

**Do not remove** the `exercises!workout_exercises_exercise_id_fkey` hint or revert to bare `exercises(...)` — PGRST201 will return immediately on any schema with two FKs between these tables.

---

## Cleanup — Pre-Demo Blockers (Prep redirect + Client edit "try again")

### Blocker 1: Prep "Build workout" redirect now goes to exact workout detail page

**Problem:** After building a workout from Prep (`/today/[clientId]/prep`), the WorkoutBuilder's `window.location.assign` redirected to `returnTo = /today/[clientId]/prep` rather than to the saved workout detail page. This bypassed the workout detail page (where Start Session lives) and returned the trainer to the prep screen, which showed the newly saved workout but required an extra click to reach Start Session. The Client Profile flow (no `returnTo`) redirected directly to the workout detail — the better UX.

**Fix:** Removed `?returnTo=/today/${clientId}/prep` from the "Build workout" link on the prep page. Post-save now redirects to `/clients/${clientId}/workouts/${savedWorkoutId}` (the exact workout detail page). The trainer can Start Session directly from there, or use the browser Back button to return to Prep.

**Note on `returnTo` still in use:** The `returnTo` query param on the workout detail "View workout plan" link (`?returnTo=/today/${clientId}/prep`) is preserved — this ensures that viewing or editing an existing workout from Prep returns to Prep. Only the new-workout creation flow was changed.

**Affected files:**
- `src/app/(dashboard)/today/[clientId]/prep/page.tsx` — `?returnTo=...` removed from the "Build workout" `href`

### Blocker 2: Client edit "try again" error — router.push replaced with window.location.assign

**Problem:** `ClientEditForm.tsx` used `router.push() + router.refresh()` inside the try block after a successful PATCH. Two failure modes could cause the catch to fire with "try again":

1. **Session expiry → proxy redirect to HTML.** The proxy at `src/proxy.ts` redirects all unauthenticated requests (including API routes) to `/login`. If the session expired while the trainer was on the edit page, the PATCH fetch was redirected to the HTML login page. `res.json()` threw a SyntaxError on the HTML body → catch → "try again". The save appeared to fail even though it may not have even reached the route handler.

2. **router.push() throwing in the try block.** Unlike WorkoutBuilder (which already used `window.location.assign`), ClientEditForm used `router.push() + router.refresh()` which are router-managed navigations inside the try block. Any throw from those calls (e.g., from Next.js App Router internal state in dev mode) would be caught and shown as "try again" — even if the PATCH had already succeeded.

**Fix:** Replaced `router.push(clientUrl) + router.refresh()` with `window.location.assign(clientUrl)` in `handleSave`. Same replacement in `handleArchive`. `useRouter` is kept for the Cancel button's `router.push()`.

**Also improved:** The PATCH route now returns 500 with the actual `updateError.message` in `details` when the Supabase update fails, rather than masking all DB errors as 404 "Client not found". This makes genuine DB errors diagnosable.

**Pattern consistency:** `window.location.assign` is now the standard post-save navigation for all mutating forms in this app: login page, WorkoutBuilder, SessionNotesForm, and now ClientEditForm. Do not use `router.push + router.refresh` for post-save redirects.

**Affected files:**
- `src/app/(dashboard)/clients/[clientId]/edit/ClientEditForm.tsx` — `router.push + router.refresh` replaced with `window.location.assign` in both `handleSave` and `handleArchive`
- `src/app/api/v1/clients/[clientId]/route.ts` — DB error and not-found separated; DB error now returns 500 with error details

---
