# Coto Trainer App — Part 5: Increment 3 Build Brief

**Version:** 1.0  
**Prerequisite:** Increment 2 acceptance criteria fully checked off.  
**Status:** Final. Hand this to Claude Code as the complete brief for Increment 3.

---

## What This Increment Produces

By the end of Increment 3 the app has:

- A live session view — dark mode, tablet-optimized, tap-to-complete sets
- Offline-tolerant session logging via IndexedDB with background sync
- Emergency contact and medical flags always visible in the session header
- In-session exercise substitution
- A simple rest timer
- Post-session notes — completable immediately or any time later
- Progress tracking — actual vs planned, stored and displayed per client
- Reassessment prompt — gentle nudge every 4–6 weeks
- Three seeded demo clients — Linda, Susan, Bob — with 6 weeks of realistic fake history

The complete core loop works after this increment: build workout → run live session → log notes → see progress. This is the version you show to a trainer.

---

## Rules For This Session

Same rules as previous increments plus:

1. The live session view must work without a network connection after initial load. Test by disabling WiFi mid-session and verifying logging still works.
2. Medical flags and emergency contact must be visible at the top of the live session view without scrolling on a standard tablet (768px wide). Test this manually.
3. All demo seed data must look realistic — not placeholder text. Names, goals, limitations, exercise history, and progress numbers should feel like real clients.
4. Session notes must be completable on yesterday's session without any blocking prompt or warning.

---

## Step 1 — Live Session View

**`src/app/(dashboard)/clients/[clientId]/workouts/[workoutId]/session/page.tsx`**

This page is a full-screen focused experience. It replaces the standard app shell entirely — no sidebar, no content-area padding, no standard layout. It uses the dark inverse palette from the design system.

### Page structure

```
┌─────────────────────────────────────────────────┐
│ SESSION HEADER (sticky, never scrolls away)     │
│ [Client name]         [End session] [Timer btn] │
│ [Medical flag] [Emergency: Name — Phone]        │
└─────────────────────────────────────────────────┘
│                                                 │
│  EXERCISE CARDS (scrollable)                    │
│                                                 │
│  [Exercise 1]                                   │
│   Set 1  ○  Set 2  ○  Set 3  ○                 │
│   Target: 3 × 10 / 65lbs                       │
│   [Cue text in italic]                          │
│   [Log actual] [Swap] [Note]                    │
│                                                 │
│  [Exercise 2]                                   │
│   ...                                           │
│                                                 │
└─────────────────────────────────────────────────┘
```

### Session header

Sticky. `position: sticky; top: 0; z-index: 50`

Left side:
- Client name — `font-serif text-2xl text-text-inverse`
- Session focus if set — `font-sans text-sm text-text-inverse-secondary`

Right side:
- Rest timer button — `btn-secondary` adapted for dark background, shows a stopwatch icon (lucide `Timer`)
- End session button — `btn-ghost` adapted for dark, text: "End session"

Below the name row — always visible, never collapsed:
- If `medical_flags` is non-empty: amber flag pill for each flag
- If `emergency_contact_name` is set: red-tinted pill showing "Emergency: [Name] — [Phone]"
- If both empty: this row is not rendered (no empty space)
- Phone number is a `tel:` link — tappable on tablet

The header must fit all of this on a 768px wide viewport without horizontal scroll. If flags are long, they wrap to a second line within the header — that is acceptable.

### Exercise cards

Each exercise gets its own card. `session-exercise-card` class from design system.

Card content:
- Exercise name — `session-exercise-name` (serif, large)
- Coaching cue — `session-exercise-cue` (italic, secondary)
- Set indicators row — circular tap targets for each set
- Target row — "Target: 3 × 10 / 65lbs" in small secondary text
- Action row — three ghost buttons: "Log actual", "Swap", "Note"

### Set indicators

Each set is a circle. Tapping marks it complete.

States:
- Pending: `set-pending-indicator` — empty circle with border
- Complete: `set-complete-indicator` — filled green circle with white checkmark

Tap behavior:
- Tap pending → immediately turns green (optimistic)
- Sync to IndexedDB instantly
- Server sync in background
- If server sync fails: stays green in UI, queued for retry — trainer never sees a failure mid-session

### Log actual panel

Tapping "Log actual" opens an inline panel below the exercise card:
- Actual sets completed (number input, defaults to target sets)
- Actual reps (number input, defaults to target reps)
- Actual weight (text input, defaults to target weight)
- Modification made (text input, optional)
- Pain noted (toggle: "Pain or discomfort noted this set")
- "Done" button closes the panel

This panel appears inline, not as a modal. The card expands to show it. Other cards remain visible above and below.

### Note panel

Tapping "Note" opens a small inline text area:
- Placeholder: "Quick note for this exercise..."
- Saves on blur
- Note displayed below the cue in small italic text once saved

### Swap in session

Same substitution panel as the workout builder. Opens as a bottom sheet. Selection replaces the exercise for this session only — does not modify the original workout. The swap is recorded in `session_exercise_logs` as `modification_made`.

### Rest timer

Tapping the timer button in the header opens a full-screen overlay timer.
- Large centered countdown display — `session-timer` class (4xl, monospace feel)
- Default: 60 seconds
- Preset buttons: 30s / 60s / 90s / 2min
- Tap anywhere to start/pause
- Tap X to dismiss
- Timer continues if overlay is dismissed — small indicator appears in header showing remaining time

---

## Step 2 — Offline Session Logging Architecture

The `offline.ts` helpers from Part 2 are implemented here. This is the most technically important part of Increment 3.

### Flow

```
Trainer taps set complete
         ↓
saveLogOffline(pendingLog)  ← writes to IndexedDB immediately
         ↓
UI updates optimistically
         ↓
useOfflineSync hook detects online status
         ↓
When online: syncPendingLogs() runs
         ↓
POST /api/v1/sessions/exercise-logs with pending items
         ↓
On success: clearSyncedLog(id) removes from IndexedDB
            sets synced_at on server record
```

### useOfflineSync hook

**`src/hooks/useOfflineSync.ts`:**

```typescript
'use client'

import { useEffect, useCallback, useState } from 'react'
import { getPendingLogs, clearSyncedLog } from '@/lib/offline'
import { createClient } from '@/lib/supabase/client'

export function useOfflineSync() {
  const [pendingCount, setPendingCount] = useState(0)
  const [syncing, setSyncing] = useState(false)
  const supabase = createClient()

  const syncPendingLogs = useCallback(async () => {
    const pending = await getPendingLogs()
    if (pending.length === 0) return

    setSyncing(true)
    setPendingCount(pending.length)

    for (const log of pending) {
      try {
        const { error } = await supabase
          .from('session_exercise_logs')
          .upsert({
            id: log.id,
            session_log_id: log.session_log_id,
            workout_exercise_id: log.workout_exercise_id,
            actual_sets: log.actual_sets,
            actual_reps: log.actual_reps,
            actual_weight: log.actual_weight,
            modification_made: log.modification_made,
            pain_noted: log.pain_noted,
            synced_at: new Date().toISOString(),
            created_at: log.created_at,
          })

        if (!error) {
          await clearSyncedLog(log.id)
          setPendingCount(prev => Math.max(0, prev - 1))
        }
      } catch {
        // Leave in IndexedDB for next sync attempt
      }
    }

    setSyncing(false)
  }, [supabase])

  useEffect(() => {
    // Sync on mount if online
    if (navigator.onLine) syncPendingLogs()

    // Sync whenever connection is restored
    window.addEventListener('online', syncPendingLogs)
    return () => window.removeEventListener('online', syncPendingLogs)
  }, [syncPendingLogs])

  return { pendingCount, syncing }
}
```

### Sync status indicator

In the session header, a small subtle indicator shows sync status:
- No pending logs: nothing shown
- Pending logs, online: small pulsing dot — "Syncing..."
- Pending logs, offline: small amber dot — "X unsaved" (not alarming — just informational)
- Never an error message — trainer should never feel their data is lost

---

## Step 3 — End Session Flow

When trainer taps "End session":

1. A confirmation bottom sheet appears:
   - "Session complete?"
   - Two options: "Complete session" and "Session was partial" and "Session was skipped"
   - "Go back" option to dismiss without ending

2. On confirmation:
   - Creates a `session_logs` record with `completed` status
   - `logged_at` set to current time
   - Sets `workout_id` link
   - Navigates to the session notes page

3. The workout view page now shows a "Session completed" badge and a link to view/edit session notes

---

## Step 4 — Session Notes Page

**`src/app/(dashboard)/clients/[clientId]/workouts/[workoutId]/notes/page.tsx`**

Accessible two ways:
- Immediately after ending a session (navigated to automatically)
- Any time later from the workout view — "Add notes" or "Edit notes" link

No blocking. No "overdue" warnings. Opening a session from three days ago and adding notes now is a first-class workflow.

Page header:
- "[Client Name] — Session Notes"
- Session date — "Wednesday, June 4"
- If notes already exist: "Edit notes" in the title, else "Add notes"

Form fields — all optional except completion status which is pre-set from the end-session flow:

**Session summary:**
- Completion status — segmented control: Full / Partial / Skipped (pre-selected from end-session, editable)
- Energy level — 5-point visual scale, tap to select (1 = very low, 5 = excellent). Display as 5 circles that fill on tap — not stars, just clean circles.
- Pain notes — textarea, placeholder: "Any pain or discomfort observed during the session..."

**What to remember:**
- Went well — textarea, placeholder: "Exercises or moments that went particularly well..."
- Modify next time — textarea, placeholder: "What to approach differently, reduce, or avoid next session..."
- Mobility observations — textarea, placeholder: "Balance, coordination, range of motion observations..."

**Next session:**
- Next focus — text input, placeholder: "Primary focus for the next session..."

**Actual weights used:**
- Auto-populated from live session logging if data exists in `session_exercise_logs`
- Shown as a read-only summary: "Leg Press: 3 × 10 / 65lbs (logged)" in a subtle secondary card
- Trainer can add weights here if they didn't log during the session — these create `session_exercise_logs` records with `synced_at` already set

Save behavior:
- "Save notes" button — `btn-primary`
- Optimistic save — updates immediately, syncs in background
- On success: navigate back to workout view or client profile
- "Skip for now" ghost link — dismisses without saving, notes can be added later

---

## Step 5 — Progress Tracking

Progress data is derived from two sources: `session_exercise_logs` and `assessments`. It is displayed on the client profile page in a dedicated section.

### Progress section on client profile

Added below the assessment summary section from Increment 1.

Section title: "Progress" — `overline`

Shows:
- **Key metrics** — derived from assessments:
  - Balance hold (left/right) — latest vs initial, shown as "8 sec → 22 sec"
  - Sit-to-stand — latest vs initial
  - Pain level — latest vs initial
  - Only shown if at least 2 assessments exist

- **Strength trends** — derived from `session_exercise_logs`:
  - Top 3 exercises by frequency for this client
  - For each: name + weight trend (first logged vs most recent)
  - e.g. "Leg Press: 55lbs → 70lbs over 8 sessions"
  - Only shown if at least 4 sessions logged

- **Attendance** — derived from `session_logs`:
  - Sessions this month vs last month
  - Current streak (consecutive weeks with at least one session)
  - e.g. "8 sessions this month · 4-week streak"

- **No data state**: "Progress data appears here after a few sessions. Keep logging to see trends."

### Progress calculation queries

These run server-side on the client profile page fetch. Use two-step queries — Supabase does not support filtering on joined table columns via `.eq()`.

```typescript
// Get assessment delta — straightforward
const { data: assessments } = await supabase
  .from('assessments')
  .select('*')
  .eq('client_id', clientId)
  .order('date', { ascending: true })

const initial = assessments?.[0]
const latest = assessments?.[assessments.length - 1]
// Delta = latest value minus initial value for each numeric field

// Get strength trends — two steps
// Step 1: get session log IDs for this client
const { data: sessionLogs } = await supabase
  .from('session_logs')
  .select('id')
  .eq('client_id', clientId)

const sessionLogIds = sessionLogs?.map(s => s.id) ?? []

// Step 2: get exercise logs for those sessions
const { data: exerciseLogs } = await supabase
  .from('session_exercise_logs')
  .select('*, workout_exercises(exercise_id, exercises(name))')
  .in('session_log_id', sessionLogIds)
  .not('actual_weight', 'is', null)
  .order('created_at', { ascending: true })

// Group by exercise name, take first and last weight logged

// Get attendance — straightforward
const thirtyDaysAgo = new Date()
thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

const { data: recentSessions } = await supabase
  .from('session_logs')
  .select('logged_at, completed')
  .eq('client_id', clientId)
  .eq('completed', 'full')
  .gte('logged_at', thirtyDaysAgo.toISOString())
```

---

## Step 6 — Reassessment Prompt

A gentle, non-intrusive nudge that appears on the client profile when 4–6 weeks have passed since the last assessment.

Appears as a soft banner below the assessment summary:

```
[Calendar icon]  It's been 6 weeks since [Name]'s last assessment.
Consider running a follow-up to track progress.  [Record assessment →]
```

Styling:
- Background: `bg-bg-secondary`
- Border: `border border-border-subtle`
- Text: `body-sm text-text-secondary`
- Never an alert color — this is a suggestion, not a warning
- Dismissible — stores dismissed state in localStorage keyed by `client_id + last_assessment_id`
- Reappears if dismissed more than 2 weeks ago and still no new assessment

Logic:
```typescript
const daysSinceLastAssessment = differenceInDays(new Date(), new Date(latestAssessment.date))
const showReassessmentPrompt = daysSinceLastAssessment >= 28
```

---

## Step 7 — Workout History on Client Profile

The "Recent sessions" section that was stubbed in Increment 1 is now implemented.

Shows the last 5 workouts for this client:
- Date — "Wednesday, June 4"
- Session focus
- Completion status badge (Full / Partial / Skipped)
- A quick note from session notes if present
- Link: "View session" → workout view page

If more than 5 workouts exist, a "View all sessions" link navigates to a simple list page at `/clients/[clientId]/sessions`.

---

## Step 8 — Demo Seed Data

Three realistic demo clients with 6 weeks of fake but believable history. This is what makes the demo impressive.

**Important:** The demo seed is a standalone script, not a SQL migration. This prevents it from ever running accidentally in production.

Add to `package.json`:
```json
"scripts": {
  "seed:demo": "npx tsx scripts/seed-demo.ts"
}
```

Create `scripts/seed-demo.ts`. The script must check the environment before running:
```typescript
if (process.env.NODE_ENV === 'production') {
  console.error('Seed script cannot run in production.')
  process.exit(1)
}
```

Run with: `npm run seed:demo` — only works when `NODE_ENV` is not production.

The script uses `createAdminClient()` from `src/lib/supabase/admin.ts` to insert all seed data. It is safe to run multiple times — use upsert with the fixed demo trainer UUID so it does not create duplicates.

### Demo trainer and organization

```
Organization: Coto de Caza Golf & Racquet Club
Organization slug: coto-de-caza
Plan: pilot

Trainer name: Michael Torres
Business name: Torres Personal Training
Email: demo@cototrainer.com
Role: admin
Password: set via Supabase Auth dashboard
Organization: linked to the organization above
```

The seed script creates the organization record and the trainer record together. The trainer is given the `admin` role so the club admin view in Increment 7 is accessible with this account.

### Client 1 — Linda

```
Name: Linda Hargrove
Age range: 60s
Goals: [
  { text: "Feel steadier on my feet — my balance has been worrying me", primary: true },
  { text: "Stay active for my grandchildren" }
]
Fitness level: Beginner
Training frequency: 2x/week
Equipment preferences: [Machines, Resistance bands]
Limitations: [
  { text: "Mild osteoporosis — avoid high impact and heavy axial loading" },
  { text: "Left knee replacement 18 months ago — monitor for swelling" }
]
Medical flags: [
  { condition: "Osteoporosis", note: "Cleared for resistance training by Dr. Patel" }
]
Emergency contact: Robert Hargrove — (949) 555-0142
PAR-Q on file: true, date: 3 months ago
Waiver on file: true, date: 3 months ago
Profile completeness: full
```

Linda's assessment (6 weeks ago):
```
Sit to stand: 8 reps
Balance left: 7 seconds
Balance right: 6 seconds
Pain level: 3
Notes: "Nervous about falling. Very motivated. Good attitude."
```

Linda's follow-up assessment (today):
```
Sit to stand: 12 reps
Balance left: 14 seconds
Balance right: 11 seconds
Pain level: 1
Notes: "Remarkable improvement in confidence and balance. Left knee holding up well."
```

Linda's 6 weeks of sessions (12 total, all completed):
- Alternating between Balance and Stability Focus template and Senior Strength and Balance template
- Leg press progressing from 45lbs → 60lbs over 12 sessions
- Session notes that sound realistic: "She walked in smiling today — said she felt more confident on the stairs at home" and "Left knee a little puffy — kept everything light and focused on upper body and balance"

### Client 2 — Susan

```
Name: Susan Whitfield
Age range: 70s
Goals: [
  { text: "Feel confident walking 18 holes — I want to finish the back nine without being exhausted", primary: true },
  { text: "Improve my posture — my husband says I'm starting to hunch" }
]
Fitness level: Intermediate
Training frequency: 2x/week
Equipment preferences: [Machines, Free weights]
Liked exercises: ["Seated Row Machine", "Leg Press", "Stationary Bike"]
Disliked exercises: ["Floor exercises", "Dead Bug", "Bird Dog"]
Limitations: [
  { text: "Right shoulder impingement — no overhead pressing" },
  { text: "Prefers not to get on the floor" }
]
Medical flags: []
Emergency contact: James Whitfield — (949) 555-0198
PAR-Q on file: true
Waiver on file: true
Profile completeness: full
Trainer notes: "Very competitive — loves to see numbers go up. Reference her golf game often. Do not schedule floor exercises."
```

Susan's assessment (6 weeks ago):
```
Sit to stand: 14 reps
Balance left: 12 seconds
Balance right: 15 seconds
Pain level: 2
Notes: "Fit and motivated. Right shoulder is the main limiter. Avoids floor work strongly."
```

Susan's follow-up assessment (today):
```
Sit to stand: 18 reps
Balance left: 19 seconds
Balance right: 22 seconds
Pain level: 1
Notes: "Significant improvement. She mentioned she finished 18 holes last weekend and felt great."
```

Susan's sessions:
- Primarily Machine Circuit and Upper Body Strength templates
- Never includes any overhead pressing or floor exercises
- Seated Row progressing from 45lbs → 65lbs
- Session notes: "She told me she walked the back nine without a cart last Saturday — first time in two years" and "Shoulder feeling good — she's been doing the band exercises at home"

### Client 3 — Bob

```
Name: Bob Callahan
Age range: 70s
Goals: [
  { text: "Get strong enough to carry my own golf bag again", primary: true },
  { text: "Lose some of this belly — doctor mentioned my blood pressure" }
]
Fitness level: Beginner
Training frequency: 1x/week
Equipment preferences: [Machines]
Limitations: [
  { text: "Type 2 diabetes — monitor energy levels, have glucose tabs available" },
  { text: "Lower back stiffness — avoid loaded forward bending" }
]
Medical flags: [
  { condition: "Type 2 diabetes", note: "Has glucose tablets in his bag. Watch for signs of hypoglycemia during longer sessions." }
]
Medications: "Metformin 500mg"
Emergency contact: Carol Callahan — (949) 555-0267
PAR-Q on file: true
Waiver on file: true
Profile completeness: full
Trainer notes: "Comes in every Tuesday at 10am. Always says he is fine — push a little harder than he lets on. Watch energy in the last 15 minutes."
```

Bob's assessment (6 weeks ago):
```
Sit to stand: 10 reps
Balance left: 9 seconds
Balance right: 11 seconds
Pain level: 2
Notes: "Deconditioned but eager. Lower back is the main concern. Diabetes well-managed."
```

Bob's follow-up assessment (today):
```
Sit to stand: 13 reps
Balance left: 15 seconds
Balance right: 14 seconds
Pain level: 2
Notes: "Steady progress. He mentioned his doctor reduced his blood pressure medication at his last checkup."
```

Bob's sessions:
- Primarily Full Body Beginner and Machine Circuit templates
- No loaded forward bending — no deadlifts, no dumbbell rows with forward lean
- Leg press progressing from 55lbs → 75lbs
- Session notes: "Energy was low in the last 10 minutes — kept an eye on him, he was fine. Had a snack after." and "He walked in today and said his bag feels lighter — his words, not mine"

---

## Step 9 — API Routes for Increment 3

**`POST /api/v1/sessions`** — create session log (called when trainer ends session)
```typescript
Body: {
  workout_id: string
  client_id: string
  completed: 'full' | 'partial' | 'skipped'
  logged_at?: string  // defaults to now()
}
Response: { data: SessionLog }
```

**`PATCH /api/v1/sessions/[sessionId]`** — update session notes
```typescript
Body: Partial<SessionLog>  // notes fields
Response: { data: SessionLog }
```

**`GET /api/v1/clients/[clientId]/sessions`** — list sessions for client
```typescript
Response: { data: SessionLog[] }
Ordered by logged_at desc
Includes workout join: { session_logs.*, workouts(date, session_focus) }
```

**`POST /api/v1/sessions/exercise-logs`** — sync offline exercise logs
```typescript
Body: { logs: SessionExerciseLog[] }
Uses upsert — safe to call multiple times with same data
Sets synced_at on each log
Response: { data: { synced: number } }
```

**`GET /api/v1/clients/[clientId]/progress`** — get progress summary
```typescript
Response: {
  data: {
    assessmentDelta: { ... } | null
    strengthTrends: { exercise: string, first: string, latest: string, sessions: number }[]
    attendance: { thisMonth: number, lastMonth: number, streak: number }
  }
}
```

---

## Step 10 — Zod Schemas for Increment 3

```typescript
// Add to src/lib/validation.ts

export const CreateSessionSchema = z.object({
  workout_id: z.string().uuid(),
  client_id: z.string().uuid(),
  completed: z.enum(['full', 'partial', 'skipped']),
  logged_at: z.string().datetime().optional(),
})

export const UpdateSessionNotesSchema = z.object({
  completed: z.enum(['full', 'partial', 'skipped']).optional(),
  energy_level: z.number().int().min(1).max(5).optional(),
  pain_notes: z.string().optional(),
  went_well: z.string().optional(),
  avoid_next: z.string().optional(),
  mobility_observations: z.string().optional(),
  next_focus: z.string().optional(),
})

export const SyncExerciseLogsSchema = z.object({
  logs: z.array(z.object({
    id: z.string().uuid(),
    session_log_id: z.string().uuid(),
    workout_exercise_id: z.string().uuid().nullable(),
    actual_sets: z.number().int().optional().nullable(),
    actual_reps: z.number().int().optional().nullable(),
    actual_weight: z.string().optional().nullable(),
    modification_made: z.string().optional().nullable(),
    pain_noted: z.boolean().default(false),
    created_at: z.string().datetime(),
  }))
})
```

---

## Step 11 — Session View Navigation Guard

When a trainer is in an active live session, navigating away should prompt a confirmation:

```typescript
// src/hooks/useSessionGuard.ts
'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'

export function useSessionGuard(isActive: boolean) {
  useEffect(() => {
    if (!isActive) return

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault()
      e.returnValue = ''
    }

    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [isActive])
}
```

A session is considered active from the moment the trainer opens the session view until they tap "End session" and confirm.

---

## Step 12 — Client Profile Updates for Increment 3

The client profile page gains two new sections built in this increment. These are added to the existing page from Increment 1 in the correct position:

Order of sections after Increment 3:
1. Header (trainer name, age, status, edit button)
2. Profile completeness banner (if applicable)
3. Medical and safety panel (if flags exist)
4. Goals
5. Training preferences
6. Limitations and injuries
7. **Assessment summary** (with reassessment prompt if applicable) ← Increment 1
8. **Progress section** ← NEW in Increment 3
9. **Recent sessions** ← NEW in Increment 3
10. Trainer notes

---

## Acceptance Criteria

Increment 3 is complete when all of the following are true:

**Live session view:**
- [ ] Dark inverse palette renders correctly — no light mode elements visible
- [ ] Session header is sticky and never scrolls away
- [ ] Client name and session focus visible in header
- [ ] Medical flags visible in header without scrolling on 768px viewport
- [ ] Emergency contact visible in header without scrolling on 768px viewport
- [ ] Emergency contact phone is a tappable tel: link
- [ ] Set indicators turn green immediately on tap (optimistic)
- [ ] Log actual panel opens inline and saves data
- [ ] Note panel opens inline and saves text
- [ ] Exercise substitution works from within session view
- [ ] Rest timer opens, counts down, presets work

**Offline logging:**
- [ ] Set completion logs to IndexedDB immediately
- [ ] Disabling WiFi mid-session does not break the UI
- [ ] Re-enabling WiFi triggers sync of pending logs
- [ ] Synced logs appear in `session_exercise_logs` with `synced_at` set
- [ ] Pending count indicator shows when offline logs exist

**End session flow:**
- [ ] Confirmation sheet appears on "End session" tap
- [ ] Completed / Partial / Skipped options work correctly
- [ ] Navigates to session notes page on confirmation
- [ ] Session log record created with correct `logged_at`

**Session notes:**
- [ ] Accessible immediately after session ends
- [ ] Accessible any time later from workout view
- [ ] No blocking prompt for delayed logging
- [ ] Energy level selector works (5-point)
- [ ] All text fields save correctly
- [ ] Auto-populated actual weights show from live logging data
- [ ] "Skip for now" dismisses without saving

**Progress tracking:**
- [ ] Assessment delta shows on client profile when 2+ assessments exist
- [ ] Strength trends show on client profile when 4+ sessions logged
- [ ] Attendance figures show correctly
- [ ] No data state shows correctly when insufficient data
- [ ] Reassessment prompt shows when 28+ days since last assessment
- [ ] Prompt is dismissible

**Session history on client profile:**
- [ ] Last 5 sessions show with date, focus, completion status
- [ ] Session notes preview shows if notes exist
- [ ] "View all sessions" link works

**Demo seed data:**
- [ ] Linda, Susan, and Bob are created in staging with correct profiles
- [ ] All three have initial and follow-up assessments
- [ ] 12 sessions each with realistic session notes
- [ ] Progress data populates correctly from seed sessions
- [ ] Assessment delta section shows meaningful numbers
- [ ] Strength trends show correct progression

**API:**
- [ ] Session log created correctly on end session
- [ ] Exercise log sync endpoint handles duplicate submissions safely (upsert)
- [ ] Progress summary endpoint returns correct calculations
- [ ] All routes validate trainer ownership

---

## What Comes Next

Increment 3 complete → the app is demo-ready.

**Before showing to a trainer at Coto:**
- [ ] Log in as the demo trainer and run through the full loop: view Linda → build a workout → print it → start session → complete a few sets → end session → add notes → view her progress
- [ ] Print Susan's workout sheet to PDF and evaluate: would you hand this to a client at a private club?
- [ ] Check the session header on an actual iPad — are Linda's medical flags visible without scrolling?
- [ ] Delete any obviously fake or placeholder data and replace with realistic content

**After trainer conversation:**
Adjust the plan for Increments 4–7 based on what you learn. Do not build AI features before the demo conversation. The demo conversation is the most valuable product research you can do.

**Increments 4–7 (planned, not yet briefed):**
- Increment 4: AI workout generation + prompt infrastructure
- Increment 5: Program blocks + AI suggestion layer
- Increment 6: Progress reports
- Increment 7: Client awareness dashboard + data export + polish
