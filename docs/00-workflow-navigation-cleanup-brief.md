# Coto Trainer App — Pre-Increment-4 Workflow & Navigation Cleanup Brief

**Version:** 2.0  
**Type:** Docs-only planning brief. No app code changes in this document.  
**Prerequisite:** Increments 1, 2, and 3 complete and working.  
**Status:** Source of truth for workflow cleanup before Increment 4.

---

## 1. Purpose

This brief exists to make the current app flow clear and usable before adding new product complexity.

This is NOT Increment 4. Do not build AI workout generation, RAG, agents, or calendar scheduling from this brief.

The goal is one thing: a trainer arriving at the club should be able to open the app, find their next client, prepare for the session, run it, log notes, and return to their client list — without hunting for where to go next at any step.

The app has working pieces from Increments 1–3. This cleanup connects them into a coherent daily path.

---

## 2. Current Problem

The app currently has:
- A working client list
- Working client profiles
- A working workout builder
- A working live session view
- Working session notes
- Working progress tracking

What it does not have is a clear daily workflow entry point. Every client tap lands on the full profile — a management screen, not a session-prep screen. There is no Today view. There is no session prep screen. There is no fast notes wrap-up. There is no end-of-day incomplete notes queue.

A trainer arriving for their 9am session should not have to navigate through profile management to find what they need. The daily workflow and the roster management workflow currently share the same entry point and that is the problem being fixed.

---

## 3. North-Star Flow

This is the complete intended daily path. Every screen decision in this brief is made against this flow.

```
Open app
  → Today view
      → at-a-glance: who is next, workout ready or not, medical flags
  → Tap client
      → Session Prep screen
          → review medical flags and emergency contact (always visible)
          → review limitations and preferences (collapsible)
          → review last session notes and next focus (prominent)
          → if workout exists: compact workout summary
          → if workout does not exist: Quick Build or Full Builder
          → tap Confirm & Start Session
  → Live Session view
      → dark mode
      → check off sets
      → log weights and reps
      → swap or substitute exercises if needed
      → tap End Session
  → Quick Notes form
      → completion status (one tap)
      → next focus (one line)
      → one observation (one line)
      → Save
  → Return to Today view
  → Next client

End of day:
  → Incomplete Notes queue (accessible from Today view)
  → Finish any sessions missing notes or next focus
```

---

## 4. Product Principles

These principles govern every decision in this brief.

**The trainer should know who is next.**
Today view shows today's planned sessions at a glance. No hunting through the client list.

**The trainer should know what to watch for.**
Medical flags and emergency contact are visible before the session starts — on the prep screen, never hidden or collapsed.

**The trainer should know whether a workout is ready.**
Prep screen shows clearly whether today's workout exists. If not, Quick Build and Full Builder are one tap away.

**The trainer should know the next action at every step.**
Every screen has one primary action. No screen requires the trainer to figure out where to go next.

**The app must support gym-floor speed, not just database management.**
Between clients a trainer has 8–10 minutes. Notes must be completable in 60 seconds. Navigation must be two taps, not four.

**Date-only scheduling is acceptable for now.**
Today view shows workouts built for today's date. No exact appointment times. No full calendar. Add scheduling only if the club confirms it is needed after the demo.

---

## 5. Screen Definitions

Each screen has one job. These definitions are fixed. Do not blur the lines between them.

| Screen | Job | Entry point |
|--------|-----|-------------|
| Today view | Daily workflow entry — who is next, what's ready | Sidebar: Today |
| Clients page | Roster and profile management | Sidebar: Clients |
| Client profile | Deep record — history, edit, assessment | Tap client on Clients page |
| Session Prep | Bridge between history and live session | Tap client on Today view |
| Live Session | Active tracking — sets, reps, weights | Confirm & Start on Prep screen |
| Quick Notes | Fast wrap-up after session ends | End Session on Live Session |
| Incomplete Notes | End-of-day cleanup queue | Link on Today view |

---

## 6. Phased Cleanup Plan

**Build one approved phase at a time. Do not build all phases in one pass.**

After each phase: run lint and build, manually test, audit acceptance criteria, then get approval before starting the next phase.

---

### Phase 1 — Today Shell, Navigation, and Read-Only Indicators

**Risk level: LOW**
Navigation labels, sidebar changes, read-only display, empty states, read-only queries only. No API writes. No session_log creation.

**What gets built:**

**Sidebar update:**
- Add Today as the first nav item above Clients
- Icon: `CalendarDays` from lucide-react
- Today is active when pathname starts with `/today`
- Root `/` redirects to `/today`

```typescript
// src/app/(dashboard)/page.tsx
import { redirect } from 'next/navigation'
export default function RootPage() {
  redirect('/today')
}
```

**Today view page — `/today`:**
- Server component
- Header: today's date in full ("Wednesday, June 4") — `heading-page font-serif`
- Subtitle: session count or "No sessions today" — `body-sm text-text-secondary`

Today's sessions section (clients with a workout built for today's date):
- Section label: "TODAY" — `overline`
- Client name, session focus, session length
- Medical flag indicator — amber pill showing "Medical flags on file" if `medical_flags` non-empty. Not the full flag text. Full flags visible on prep screen only.
- Primary action: "Prepare" button — navigates to `/today/[clientId]/prep`
- Full card is tappable — same destination as Prepare button

Recent clients section (seen in last 7 days, no workout today):
- Section label: "RECENT CLIENTS" — `overline`
- `card-secondary` treatment
- Client name, last session date ("3 days ago")
- "Build session" ghost button — navigates to `/clients/[clientId]/workouts/new`

Empty state (nothing today, no recent clients):
- "No sessions today"
- "Your upcoming clients will appear here."
- Link to `/clients`

**Data queries (read-only):**
```typescript
const today = new Date().toISOString().split('T')[0]

// Workouts built for today
const { data: todayWorkouts } = await supabase
  .from('workouts')
  .select('*, clients(id, name, medical_flags, emergency_contact_name, limitations)')
  .eq('trainer_id', trainerId)
  .eq('date', today)
  .is('deleted_at', null)

// Recent clients not in today's list
const { data: recentSessions } = await supabase
  .from('session_logs')
  .select('*, clients(id, name)')
  .eq('trainer_id', trainerId)
  .gte('logged_at', sevenDaysAgo)
  .not('client_id', 'in', todayClientIds)
  .order('logged_at', { ascending: false })
```

**Acceptance criteria — Phase 1:**
- [ ] Sidebar shows Today as first item with CalendarDays icon
- [ ] Root `/` redirects to `/today`
- [ ] Today view renders today's workouts section correctly
- [ ] Today view renders recent clients section correctly
- [ ] Medical flag indicator shows amber pill — not full flag text
- [ ] Empty state renders when no sessions and no recent clients
- [ ] Prepare button and full card tap both navigate to `/today/[clientId]/prep` (page can 404 for now — Phase 2 builds it)
- [ ] Clients sidebar item still navigates to `/clients` — no change to existing behavior
- [ ] No API writes of any kind in this phase

---

### Phase 2 — Session Prep Screen (Read-Only)

**Risk level: MEDIUM**
New server component page, read-only queries, parallel data fetching. No API writes. No session_log creation. Confirm & Start button renders but does not fire yet — placeholder only.

**Route:** `/today/[clientId]/prep`

**What gets built:**

Server component. Focused layout — max-width 600px centered. Standard app shell, no special chrome.

**Header:**
- Back button (chevron left) — navigates to `/today`
- Client name — `heading-page font-serif`
- "View full profile" link — `btn-ghost text-sm` — right side — navigates to `/clients/[clientId]`

**Data fetching (all read-only, fetched in parallel):**
```typescript
const [client, todayWorkout, lastSession, lastNotes] = await Promise.all([
  supabase.from('clients').select('*').eq('id', clientId).single(),

  supabase.from('workouts')
    .select('*, workout_exercises(*, exercises(name, category))')
    .eq('client_id', clientId)
    .eq('date', today)
    .is('deleted_at', null)
    .maybeSingle(),  // maybeSingle — null if no workout today, not an error

  supabase.from('session_logs')
    .select('*, workouts(date, session_focus)')
    .eq('client_id', clientId)
    .order('logged_at', { ascending: false })
    .limit(1)
    .maybeSingle(),

  supabase.from('session_logs')
    .select('next_focus, went_well, avoid_next')
    .eq('client_id', clientId)
    .not('next_focus', 'is', null)
    .order('logged_at', { ascending: false })
    .limit(1)
    .maybeSingle(),
])
```

Note: use `.maybeSingle()` not `.single()` for workout and session queries — these legitimately return null and should not throw.

**Section 1 — Safety flags (always first, never hidden)**

Renders only if `medical_flags` non-empty OR `emergency_contact_name` is set. If neither exists, section does not render — no empty space.

Medical flags card (amber left-border):
```
⚠  Medical flags
   [flag 1]
   [flag 2 if exists]
```

Emergency contact card (red-tinted):
```
Emergency contact: [Name] — [Phone as tappable tel: link]
```

Medical flags card renders first. Emergency contact card renders below it. Never collapsed. Never hidden. Must be visible without scrolling on a 768px wide tablet.

**Section 2 — Last session summary**

If previous session exists:
```
[card-secondary]
LAST SESSION                    [relative date — "3 days ago"]
[session_focus]

"[next_focus]"    ← prominent, slightly larger text — trainer's note to themselves

Went well: [went_well if present]
Watch: [avoid_next if present]
```

`next_focus` is the most important line on this screen. Visually distinct — `body-lg` or `text-lg`, not buried at the same weight as the other fields.

If no previous session: soft neutral card — "First session with [Name]"

If previous session exists but next_focus is null: show went_well and avoid_next only.

**Section 3 — Today's workout**

If workout exists:
```
[card]
TODAY'S WORKOUT
[session_focus] · [session_length_min] min · [intensity]

Warm-up    2 exercises
Main set   6 exercises
Cooldown   1 exercise

[Edit workout]     [View full workout]
```

Exercise count by category — not full exercise list. Two secondary buttons for edit and view.

[CONFIRM & START SESSION] — `btn-primary` full width large — **renders as a placeholder in Phase 2. Does not create a session_log yet. Add a console.log or disabled state with a tooltip "Coming in Phase 3."**

If no workout exists:
```
[card — dashed border, bg-bg-secondary]
No workout built for today

[Quick build]     [Full builder]
```

Quick build → `/clients/[clientId]/workouts/new?mode=fast`
Full builder → `/clients/[clientId]/workouts/new?mode=full`
Confirm & Start button: hidden when no workout exists.

**Section 4 — Client quick context (collapsed by default)**

Expandable — chevron toggle. Collapsed by default.

When expanded:
- Primary goal
- Active limitations (one line each)
- Equipment preferences
- Trainer private notes

**Acceptance criteria — Phase 2:**
- [ ] Prep screen renders at `/today/[clientId]/prep`
- [ ] Back button returns to `/today`
- [ ] "View full profile" navigates to `/clients/[clientId]`
- [ ] Medical flags card renders first when flags exist — not hidden
- [ ] Emergency contact renders below flags — phone is a tappable tel: link
- [ ] Neither flags nor emergency contact are collapsed
- [ ] Both visible without scrolling on 768px wide tablet (verify manually)
- [ ] `next_focus` renders prominently — visually larger than supporting fields
- [ ] "First session" state renders correctly when no previous session log
- [ ] Workout summary shows exercise counts by category — not full list
- [ ] Edit workout and View full workout links work
- [ ] Confirm & Start button is a placeholder — no API write fires
- [ ] No-workout state shows Quick build and Full builder links
- [ ] Client quick context is collapsed by default — expander works
- [ ] `.maybeSingle()` used for workout and session queries — no 404 on missing data
- [ ] Trainer ownership validated — trainer cannot view another trainer's client prep screen

---

### Phase 3 — Confirm & Start Live Session

**Risk level: HIGH**
API write. Creates a `session_logs` record. Changes live session redirect behavior. Must stop and ask before building.

**Stop and confirm before building Phase 3:**
- Does confirming create a new session_log, or does the existing end-session flow already create one?
- What prevents duplicate session_logs if the trainer taps Confirm twice?
- Does the live session view need to receive a `session_log_id` to function correctly?
- What is the correct workout/session relationship — does the live session view need to know which session_log it belongs to?

**Intended behavior (subject to confirmation):**

Tapping Confirm & Start:
1. POST to `/api/v1/today/[clientId]/prep/confirm` with `{ workout_id }`
2. Server creates a `session_logs` record: `logged_at = now()`, `completed = null` (in progress), `workout_id`, `client_id`, `trainer_id`
3. Server validates trainer ownership before inserting
4. Server checks for existing in-progress session_log for this workout — returns existing if found (idempotent, prevents duplicates)
5. Returns `{ session_log_id }`
6. Client navigates to `/clients/[clientId]/workouts/[workoutId]/session?sessionLogId=[id]`

Live session back navigation after this phase:
- End session → navigates to `/today` not to client profile
- This is a behavior change to existing code — confirm before touching

**Acceptance criteria — Phase 3:**
- [ ] Confirm & Start creates exactly one session_log per workout (idempotent)
- [ ] Double-tap does not create duplicate records
- [ ] Trainer ownership validated before insert
- [ ] Live session view receives session_log_id correctly
- [ ] End session returns to `/today`
- [ ] Existing session notes flow still works after redirect change

---

### Phase 4 — Quick Notes Mode

**Risk level: MEDIUM**
UI change to existing notes form. Does not change the data saved — only the presentation. `next_focus` already exists in the schema. Observation field maps to existing `went_well` or handled as a single free-text field for now.

**What gets built:**

Update `/clients/[clientId]/workouts/[workoutId]/notes/page.tsx` — add a two-mode form.

**Quick mode (default on load):**

Three fields:
1. Completion status — segmented control: Full / Partial / Skipped — pre-set from end-session confirmation
2. Next focus — text input — "What's the focus next session?"
3. One observation — textarea — "Anything to note from this session?"

One primary button: "Save quick notes"
One ghost link below: "Add more detail ↓" — expands full mode

**Full mode (expanded):**
All existing fields slide in below quick fields. Quick fields remain at top — not duplicated. Save button label changes to "Save notes."

**Back navigation after save:**
Both quick save and full save return to `/today` — not to workout view.

Do not remove or alter the full notes data structure. This is UI-only — the same fields save to the same columns.

**Acceptance criteria — Phase 4:**
- [ ] Quick mode shows three fields on load
- [ ] "Add more detail" expander works — full fields slide in below
- [ ] Quick fields not duplicated in expanded mode
- [ ] next_focus saves to `session_logs.next_focus`
- [ ] Quick save works without filling expanded fields
- [ ] Save returns to `/today` in both modes
- [ ] Existing full notes data loads correctly if notes already exist for this session
- [ ] No existing notes data is lost or overwritten by this change

---

### Phase 5 — Client Card Today Badge

**Risk level: LOW**
Read-only query addition to existing client list page. UI badge added to existing ClientCard component. No schema changes.

**What gets built:**

Add today workout check to `/clients` page fetch:
```typescript
const { data: todayWorkoutClientIds } = await supabase
  .from('workouts')
  .select('client_id')
  .eq('trainer_id', trainerId)
  .eq('date', today)
  .is('deleted_at', null)

const clientsWithTodayWorkout = new Set(
  todayWorkoutClientIds?.map(w => w.client_id) ?? []
)
```

Badge on ClientCard:
```typescript
{clientsWithTodayWorkout.has(client.id) && (
  <Link
    href={`/today/${client.id}/prep`}
    onClick={(e) => e.stopPropagation()}
    className="inline-flex items-center px-2 py-1 rounded-full
               bg-accent-complete-bg text-accent-complete
               font-sans text-xs font-medium"
  >
    Today
  </Link>
)}
```

Main card tap → full profile (no change).
Today badge tap → prep screen.
`e.stopPropagation()` prevents both navigations firing.

**Acceptance criteria — Phase 5:**
- [ ] Today badge appears on cards with a workout for today's date
- [ ] Today badge navigates to prep screen
- [ ] Today badge tap does not trigger card navigation
- [ ] Main card tap still navigates to full profile (no change)
- [ ] No badge appears when no workout exists for today

---

### Phase 6 — Incomplete Notes Queue

**Risk level: LOW–MEDIUM**
Read-only query. New small UI section on Today view. Define before building.

**Define incomplete notes before building:**
A session is incomplete if:
- A `session_logs` record exists for today or the last 3 days
- AND `next_focus` is null
- AND `completed` is null or the session was logged as full/partial but has no notes

**Smallest useful version:**
A small section on the Today view below the main sections — "Needs notes" — listing sessions from the last 3 days with missing `next_focus`. Each item links directly to the notes page for that session.

Do not overbuild. This is a simple list with links, not a separate page.

**Acceptance criteria — Phase 6:**
- [ ] "Needs notes" section appears on Today view when incomplete sessions exist
- [ ] Only sessions from last 3 days shown — not all history
- [ ] Each item links directly to the correct notes page
- [ ] Section does not appear when no incomplete sessions exist
- [ ] No new schema or API writes required

---

## 7. Risk Levels Summary

| Phase | Risk | Reason |
|-------|------|--------|
| 1 — Today shell | LOW | Navigation, labels, read-only queries, empty states |
| 2 — Prep screen | MEDIUM | New server component, read-only queries, parallel fetches |
| 3 — Confirm & Start | HIGH | API write, session_log creation, live session redirect change |
| 4 — Quick Notes | MEDIUM | UI change to existing form, back navigation change |
| 5 — Today badge | LOW | Read-only query addition, badge UI only |
| 6 — Incomplete Notes | LOW–MEDIUM | Read-only query, small UI addition |

---

## 8. Stop-and-Ask Rules

Claude must stop and ask before doing any of the following — even if it seems like the obvious next step:

- Any API write (`POST`, `PATCH`, `DELETE`)
- Creating or modifying `session_logs` records
- Changing how session notes are saved or what triggers their creation
- Changing live session view redirect behavior
- Any schema change or migration
- Any RLS policy change or grant
- Regenerating `database.types.ts`
- Using the service role or admin client
- Changing seed scripts
- Any change to existing working flows: client profile, workout builder, workout detail, print, live session, end session, progress, saved workout plans

When in doubt: stop and ask. Do not assume approval from prior context.

---

## 9. Navigation Structure (Fixed)

```
Sidebar
├── Today                         ← daily workflow entry point
│   └── Session card
│       └── Tap → /today/[clientId]/prep
│                 ├── [Confirm & Start] → Live Session
│                 ├── [Quick Build]     → Builder (fast mode)
│                 ├── [Full Builder]    → Builder (full mode)
│                 ├── [Edit Workout]    → Builder (pre-loaded)
│                 ├── [View Workout]    → Workout detail
│                 └── [View Profile]   → Full Profile
│
└── Clients                       ← roster management entry point
    └── Client card
        ├── Tap main area         → /clients/[clientId] (full profile)
        └── Tap Today badge       → /today/[clientId]/prep
```

Key rules — do not deviate:
- Today → Prep → Session. Always.
- Clients → Full Profile. Always.
- Full Profile always reachable in one tap from either path.
- Prep screen only accessible from Today view or Today badge.
- No screen requires passing through an unrelated screen.

---

## 10. Preserved Existing Flows

These flows are working and must not be changed in this cleanup:

- Client profile view and edit
- Workout builder (fast entry and full builder)
- Workout detail view
- Print / PDF export
- Live session view and set logging
- End session confirmation
- Session notes (full mode)
- Progress tracking and assessment
- Saved workout plans and templates

If any change in this brief would touch these flows, stop and ask first.

---

## 11. Deferrals

Explicitly out of scope for this brief and for Increment 4:

- AI workout generation
- RAG or agentic AI features
- Full calendar scheduling with exact appointment times
- Complex admin or multi-trainer team workflows
- Broad UI redesigns of existing screens
- Messaging or payment features
- Club-level reporting beyond what exists

---

## 12. Club Questions Before Deeper Builds

Answer these in the trainer conversation before building Increment 4 and beyond:

- Do trainers plan workouts before sessions or build them live on the floor?
- Do they need exact appointment times or is a Today list sufficient?
- What do they check before a client walks in — what's on their mental checklist?
- What notes feel required immediately after a session versus optional?
- Who needs to see incomplete notes — just the trainer, or management too?
- What would make this annoying to use on the gym floor?
- How do they currently handle a client who shows up without a planned session?

---

## 13. Build Instructions for Claude Code

- Do not build all phases at once
- Build one approved phase at a time
- Run `npm run build` and `npm run lint` after every code change
- Manually test acceptance criteria before marking a phase complete
- Report files changed, what was built, and any decisions made
- Preserve all current working flows
- Stop and ask on any HIGH risk item before proceeding
- Do not add features not listed in this brief

---

## 14. What Comes After This Cleanup

Cleanup complete → validate the demo with a trainer at Coto → then decide Increment 4.

Do not position AI Workout Generation as the immediate next step. The trainer conversation comes first. What is learned in that conversation shapes what gets built in Increment 4 — whether that is AI generation, scheduling, reporting, or something else entirely.

The workflow is now clearly defined:

```
Today → Prep → Live Session → Quick Notes → Today
```

Every screen has one job. The trainer knows where they are and what comes next at every point in their day.