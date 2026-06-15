# CLAUDE.md — Coto Trainer App

This file is read automatically at the start of every Claude Code session.
Follow everything here without being asked. Ask before doing anything not covered here.

---

## What This App Is

A client management and workout programming tool for personal trainers at private clubs.
The club buys it. Trainers use it daily. Clients never log in.
Built for tablet-first use on the gym floor with older, affluent clients (50–75 years old).
The trainer is the product. This software makes them look and perform like a premium service.

---

## Current Work

```
Increment:  Cleanup
Step:       Pre-demo UX clarity pass (copy, labels, hierarchy, empty states)
Brief:      docs/00-workflow-navigation-cleanup-brief.md
Previous:   Workflow bug audit complete — PGRST201 FK-hint fix, Today dedup, Prep maybeSingle,
            double-submit guard, Notes returnTo, window.location.assign post-save. Golden path
            verified end-to-end. See docs/06 final sections for full record.
```

**Update this block at the start of every session before doing anything else.**

---

## Pre-Build Requirements

These must exist before any code is written. Confirm before starting Part 2:

- [ ] Two Supabase projects created at supabase.com — `coto-trainer-prod` and `coto-trainer-staging`
- [ ] `.env.local` created with staging project URL, anon key, and service role key
- [ ] This CLAUDE.md is in the project root and doc filenames match `docs/` folder exactly

If any of these are missing, stop and resolve them before proceeding.

---

- Next.js 14 App Router
- Supabase (PostgreSQL, Auth, Storage)
- TypeScript strict mode
- Tailwind CSS with CSS variable tokens
- Lucide React for icons
- Zod for validation
- date-fns for date utilities
- sonner for toast notifications
- @dnd-kit/core + @dnd-kit/sortable for drag-to-reorder
- Sentry for error monitoring
- Vercel for deployment

---

## Folder Structure

```
src/
├── app/
│   ├── (auth)/login/page.tsx
│   ├── (dashboard)/
│   │   ├── clients/
│   │   │   ├── page.tsx
│   │   │   ├── new/page.tsx
│   │   │   └── [clientId]/
│   │   │       ├── page.tsx
│   │   │       ├── edit/page.tsx
│   │   │       ├── assessment/page.tsx
│   │   │       └── workouts/
│   │   │           ├── new/page.tsx
│   │   │           └── [workoutId]/
│   │   │               ├── page.tsx
│   │   │               ├── session/page.tsx
│   │   │               ├── notes/page.tsx
│   │   │               └── print/page.tsx
│   │   ├── profile/
│   │   │   ├── setup/page.tsx
│   │   │   └── edit/page.tsx
│   │   └── layout.tsx
│   ├── api/v1/
│   ├── globals.css
│   └── layout.tsx
├── components/
│   ├── ui/          — Button, Input, Card, Badge, Flag, ErrorBoundary
│   ├── layout/      — Sidebar, SidebarNav, TrainerHeader
│   ├── clients/     — ClientCard, ClientList, ClientProfile, QuickAddForm, FullProfileForm
│   ├── workouts/    — WorkoutBuilder, FastEntryMode, FullBuilderMode, ExerciseRow, SubstitutionPanel
│   ├── session/     — SessionShell, SessionHeader, ExerciseCard, SetRow, RestTimer
│   └── print/       — WorkoutSheet
├── lib/
│   ├── supabase/    — client.ts, server.ts, admin.ts, middleware.ts
│   ├── utils.ts     — cn() helper
│   ├── offline.ts   — IndexedDB session logging
│   ├── optimistic.ts
│   ├── validation.ts — Zod schemas
│   └── completeness.ts — profile completeness calculation
├── hooks/
│   ├── useTrainer.ts
│   ├── useClient.ts
│   ├── useWorkout.ts
│   └── useOfflineSync.ts
└── types/
    ├── database.types.ts  — generated from Supabase, never edit manually
    └── app.types.ts
```

---

## Hard Rules — Follow Without Exception

### Code
1. Never hardcode a hex color value anywhere. Always use a CSS variable.
2. Never set an interactive element below 44px height.
3. Every API route calls `validateTrainer` before touching the database.
4. Every API route returns this error shape: `{ error: string, code: string, details?: unknown }`
5. All API routes live under `/api/v1/` — versioned from day one.
6. Never use `SUPABASE_SERVICE_ROLE_KEY` in a client component. Server only.
7. Never hard-delete client, workout, or session data. Always soft delete with `deleted_at`.
8. Supabase types from `database.types.ts` are the source of truth. Never write raw SQL types by hand.
9. Every new page wraps its main content in an `ErrorBoundary`.
10. All schema changes go through a migration file. No manual edits to the database.

### Design
11. Serif font (`font-serif` / `--font-serif`) for headings and client names only. Everything else is sans-serif.
12. The live session view uses the dark inverse palette exclusively. Never mix light and dark tokens in one view.
13. Suggestion cards always use: `bg-accent-suggestion-bg` background + `border-l-4 border-accent-suggestion-border`. Never just yellow text.
14. Completion states always use green — `accent-complete` and `accent-complete-bg`.
15. Medical flags and emergency contact are never hidden, never collapsed, never behind a toggle in session view.
16. Print styles use the print token scale from globals.css. Never the app token scale.
17. No hardcoded spacing values. Always use the `--space-*` scale or Tailwind spacing tokens.

### Behavior
18. No features outside the current increment brief. If something seems like it should exist but isn't in the brief, skip it and note it in a comment.
19. Ask before making any architectural decision not covered in the brief or this file.
20. When a step is complete, say so explicitly and list what was built before moving on.
21. If a build step requires an intentional deviation from the original docs/briefs because of framework versions, bugs, or actual build behavior, update `docs/06-implementation-notes.md` before moving to the next step.

---

## Design System Reference

Full design system: `docs/02-design-system.md`

Key tokens (use these, never hardcode):
```css
--bg-primary: #fafaf8          /* app background */
--bg-secondary: #f4f4f1        /* cards, sidebar */
--bg-inverse: #1e1e1c          /* live session mode */
--text-primary: #1c1c1a        /* warm charcoal */
--text-secondary: #5c5c58
--accent-suggestion: #f9e94e   /* sunshine yellow */
--accent-complete: #22a364     /* completion green */
--status-warning: #e8a020      /* medical flags */
--status-error: #d63c3c
--font-serif: 'Playfair Display', Georgia, serif
--font-sans: 'DM Sans', system-ui, sans-serif
--touch-target-min: 44px
```

---

## Supabase Client Rules

Three clients exist. Use the right one:

- `src/lib/supabase/client.ts` — browser/client components only
- `src/lib/supabase/server.ts` — server components and API routes only
- `src/lib/supabase/admin.ts` — exports `createAdminClient()` function, bypasses RLS, server only, never in client components. Always call the function — never import a shared instance.

---

## API Route Pattern

Every API route follows this exact structure:

```typescript
import { validateTrainer } from '@/lib/supabase/middleware'
import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const { trainerId, error } = await validateTrainer(request)
  if (error) return error

  const supabase = await createClient()
  const { data, error: queryError } = await supabase
    .from('table_name')
    .select('*')

  if (queryError) {
    return NextResponse.json(
      { error: 'Failed to fetch', code: 'QUERY_ERROR' },
      { status: 500 }
    )
  }

  return NextResponse.json({ data })
}
```

---

## Optimistic Update Pattern

Apply in client components for any interaction needing instant feedback:

```typescript
const previous = currentState
setState(optimisticValue)        // update immediately
try {
  await serverMutation()         // sync in background
} catch {
  setState(previous)             // roll back on failure
}
```

---

## Multi-Tenancy Model

Three access levels enforced by RLS + middleware:
- **Trainer** — sees only their own clients, workouts, sessions
- **Club admin** — sees aggregate counts across their organization, never individual client health data
- **Global** — exercise library and templates visible to all authenticated users

Every query is already scoped by RLS. `validateTrainer` is the second enforcement layer.

---

## Document Index

| File | Contents |
|------|----------|
| `docs/06-implementation-notes.md` | **Required before every build step** — decisions that differ from the briefs due to framework versions or build behavior |
| `docs/02-design-system.md` | Full CSS design system, all tokens, component patterns, print stylesheet |
| `docs/01-swe-foundation.md` | Full SWE foundation — schema, RLS policies, indexes, client setup, middleware |
| `docs/03-increment-1-build-brief.md` | Increment 1 build brief — auth, trainer profile, client profiles |
| `docs/04-increment-2-build-brief.md` | Increment 2 build brief — workout builder, templates, print export |
| `docs/05-increment-3-build-brief.md` | Increment 3 build brief — live session, offline sync, progress, seed data |
| `docs/00-coto-trainer-app-plan.md` | Full product and business plan |

Read `docs/06-implementation-notes.md` before every build step. Read the relevant increment brief at the start of each increment. Do not read docs outside the current increment unless specifically asked.

---

## Session Checklist

Start of every session:
- [ ] Update the Current Work block above
- [ ] Read `docs/06-implementation-notes.md`
- [ ] Read the relevant step in the current increment brief
- [ ] Confirm understanding of the step before writing any code

End of every session:
- [ ] State explicitly what was built
- [ ] List any acceptance criteria that still need to be tested manually
- [ ] Note any decisions made that aren't in the brief (for future sessions)
