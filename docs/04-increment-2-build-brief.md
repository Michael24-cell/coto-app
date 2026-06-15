# Coto Trainer App — Part 4: Increment 2 Build Brief

**Version:** 1.0  
**Prerequisite:** Increment 1 acceptance criteria fully checked off.  
**Status:** Final. Hand this to Claude Code as the complete brief for Increment 2.

---

## What This Increment Produces

By the end of Increment 2 the app has:

- A seeded global exercise library tuned for private club older-adult clients
- A global workout template library with 12 starting templates
- A workout builder with two modes: fast-entry and full builder
- Exercise substitution panel in both modes
- Trainer custom template saving
- A print route that produces a trainer-branded workout sheet
- Print stylesheet verified in Chrome and Safari

No AI yet. No session logging yet. The trainer can build a complete workout and print a professional sheet. That is the entire goal of this increment.

---

## Rules For This Session

Same rules as Increment 1 plus:
1. No AI calls in this increment. Any exercise generation is template-based only.
2. Fast-entry mode must complete in under 60 seconds on a tablet. Test this manually.
3. Print output must look professional enough to hand to a client at a private club without embarrassment. Test by printing to PDF before marking complete.
4. Exercise library seed data runs once via a migration script, not on every app load.

---

## Step 1 — Exercise Library Seed Data

Run this as migration 002 against staging. Global exercises have `trainer_id = null`.

The exercise library is organized into categories. Every exercise includes a `default_cue` written in the voice of a skilled trainer — not generic fitness website language.

```sql
-- Migration 002: Global exercise library seed

insert into public.exercises (name, category, equipment_needed, default_cue, modification_notes, trainer_id) values

-- WARM-UP
('Treadmill Walk', 'Warm-up', 'Treadmill', 'Easy conversational pace — we are just waking up the body, not training yet.', 'Reduce incline to 0% if balance is a concern. Hold rails lightly if needed.', null),
('Stationary Bike', 'Warm-up', 'Stationary bike', 'Low resistance, smooth pedaling. Focus on loosening the hips and getting the blood moving.', 'Adjust seat height so knee has a slight bend at the bottom of the pedal stroke.', null),
('Arm Circles', 'Warm-up', 'None', 'Small circles first, then gradually wider. Feel the shoulder joint loosening up.', 'If any shoulder discomfort, keep circles small and below shoulder height.', null),
('Hip Circles', 'Warm-up', 'None', 'Hands on hips, draw big slow circles. This is about mobility, not speed.', 'Hold a wall or chair for balance support if needed.', null),
('Seated March', 'Warm-up', 'Chair', 'Sit tall, alternate lifting knees. Engage the core gently — think about sitting up straight throughout.', 'Good starting point for clients with balance concerns.', null),
('Standing Hip Hinge', 'Warm-up', 'None', 'Hinge at the hips, not the waist. Feel the hamstrings engage as you push your hips back.', 'Use a wall behind you to guide the movement if needed.', null),

-- LOWER BODY
('Leg Press', 'Lower body', 'Leg press machine', 'Push through the whole foot — heel and toes both in contact with the platform. Control the return.', 'Adjust foot position higher on the platform to reduce knee stress. Never lock the knees at the top.', null),
('Seated Leg Extension', 'Lower body', 'Leg extension machine', 'Slow and controlled on the way down — the lowering phase is where the work happens.', 'Reduce range of motion if knee discomfort. Stop short of full extension if needed.', null),
('Seated Leg Curl', 'Lower body', 'Leg curl machine', 'Curl all the way and hold briefly at the bottom. Feel the hamstring working.', 'Avoid if recent hamstring injury. Reduce weight significantly if this is new.', null),
('Goblet Squat', 'Lower body', 'Dumbbell or kettlebell', 'Hold the weight at chest height, sit back and down as if finding a chair behind you. Keep chest tall.', 'Use a chair as a target to sit to — touch and return. Reduces depth concerns.', null),
('Box Step-Up', 'Lower body', 'Step or low box', 'Place the whole foot on the box, drive through the heel to stand. Do not push off the back foot.', 'Use a lower step. Hold a rail or wall for balance support.', null),
('Standing Hip Abduction', 'Lower body', 'Cable machine or band', 'Slow controlled movement out and back. Hold a surface for balance — this is not a speed exercise.', 'Use a band around the ankles instead of cable if preferred. Reduce range if hip discomfort.', null),
('Seated Hip Abduction', 'Lower body', 'Hip abduction machine', 'Full range, slow return. Good for hip stability and glute activation without balance demands.', 'Adjust pad width to comfortable range. No need to push to maximum width.', null),
('Calf Raise', 'Lower body', 'Step or flat floor', 'Rise slowly, hold at the top for one count, lower with control. Balance and ankle strength together.', 'Hold a wall or rail for balance. Start on flat floor before progressing to a step.', null),
('Sit to Stand', 'Lower body', 'Chair', 'Scoot forward to the edge of the seat, feet hip-width, lean forward slightly and stand. Resist the urge to push off the arms.', 'A critical functional movement. Adjust chair height to make it easier or harder.', null),

-- UPPER BODY — PUSH
('Chest Press Machine', 'Upper body push', 'Chest press machine', 'Drive forward smoothly — no jerking. Keep the lower back gently in contact with the pad throughout.', 'Preferred over bench press for clients with shoulder concerns. Adjust seat height so handles are at mid-chest.', null),
('Shoulder Press Machine', 'Upper body push', 'Shoulder press machine', 'Press up and slightly forward — not straight up. Stop before arms are fully locked.', 'Avoid for clients with rotator cuff issues unless cleared. Reduce weight and range significantly if returning from shoulder issue.', null),
('Dumbbell Lateral Raise', 'Upper body push', 'Dumbbells', 'Lead with the elbows, not the hands. Stop at shoulder height — no higher needed.', 'Very light weight to start. Avoid above shoulder height for clients with impingement.', null),
('Incline Dumbbell Press', 'Upper body push', 'Dumbbells and adjustable bench', 'Controlled descent to chest, press up and together. Elbows at about 45 degrees — not flared wide.', 'Adjust incline lower if shoulder discomfort. Start with lighter weight than expected.', null),
('Push-Up (Wall)', 'Upper body push', 'Wall', 'Stand an arms length from the wall, lean forward and push back. Excellent entry point for upper body push strength.', 'Progress to incline push-up on a bench when this becomes easy.', null),

-- UPPER BODY — PULL
('Seated Row Machine', 'Upper body pull', 'Row machine', 'Pull the handles to your lower ribs, squeeze the shoulder blades together, then slow controlled return.', 'One of the best exercises for posture and upper back strength. Prioritize for most clients.', null),
('Lat Pulldown', 'Upper body pull', 'Cable machine', 'Pull to upper chest, not behind the neck. Lean back very slightly — not dramatically.', 'Avoid behind-the-neck variation entirely. Reduce weight if client is pulling with momentum.', null),
('Dumbbell Row', 'Upper body pull', 'Dumbbell and bench', 'Support the same-side hand on the bench. Pull the elbow up and back — imagine tucking your elbow into your back pocket.', 'A sturdy chair works as well as a bench. Lighter weight than expected for new clients.', null),
('Face Pull', 'Upper body pull', 'Cable machine with rope', 'Pull toward your face, elbows high, thumbs toward your ears at the end. Excellent for rotator cuff health.', 'Reduce weight significantly — this is a corrective exercise, not a strength exercise.', null),
('Reverse Fly Machine', 'Upper body pull', 'Reverse fly machine', 'Open the arms slowly and with control. Squeeze the shoulder blades at the back position and hold briefly.', 'Very important for posture. Light weight, focus on feel over weight.', null),
('Bicep Curl Machine', 'Upper body pull', 'Bicep curl machine', 'Full range, slow on the way down. Keep elbows against the pad throughout.', 'Machine version removes balance and stabilization demands — good starting point.', null),
('Dumbbell Bicep Curl', 'Upper body pull', 'Dumbbells', 'Curl one or both arms, keep the elbow still. Lower slowly — count three seconds on the way down.', 'Seated version on a bench reduces fatigue and balance demands.', null),

-- CORE
('Dead Bug', 'Core', 'Mat', 'Lie on your back, arms up, knees at 90 degrees. Lower opposite arm and leg slowly toward the floor without arching the lower back.', 'Keep the lower back pressed gently into the mat throughout. Reduce range of motion if back arches.', null),
('Bird Dog', 'Core', 'Mat', 'On hands and knees, extend opposite arm and leg. Hold for two counts, return with control. Spine stays neutral — not arching.', 'Place a foam roller or water bottle on the back — if it falls, you are rotating too much.', null),
('Seated Core Twist', 'Core', 'Chair or bench', 'Sit tall, arms crossed or holding a light weight. Rotate from the torso — not just the arms.', 'Good option when floor exercises are not appropriate. Keep hips still.', null),
('Plank (Modified)', 'Core', 'Mat', 'Knees down, forearms on the mat. Hold a straight line from knees to shoulders. Breathe normally.', 'Progress to full plank when this is comfortable for 30 seconds.', null),
('Standing Pallof Press', 'Core', 'Cable machine or band', 'Hold the handle at chest height and press straight out, resist the rotation. Hold for two counts, return.', 'The resistance is trying to pull you sideways — your job is to resist it. Very functional core training.', null),

-- BALANCE AND STABILITY
('Single Leg Balance', 'Balance', 'None', 'Stand on one foot, find a fixed point to look at. Hold as long as comfortable, switch sides.', 'Stand near a wall or chair for safety. Progress by closing eyes only when very stable.', null),
('Tandem Stance', 'Balance', 'None', 'Place one foot directly in front of the other, heel to toe. Hold tall, look forward.', 'Hold a chair or wall initially. This is more demanding than it looks.', null),
('Step Over', 'Balance', 'Cones or markers', 'Step slowly over each marker with deliberate control. Focus on the standing leg stability.', 'Reduce height of markers. Hold a rail if needed.', null),
('Balance Board', 'Balance', 'Balance board or BOSU', 'Start by simply standing and finding your center. Progress to gentle weight shifts.', 'Always spot this exercise closely. Start with the flat side of BOSU up.', null),
('Heel to Toe Walk', 'Balance', 'None', 'Walk in a straight line placing heel directly in front of toe. Arms out for balance.', 'Walk alongside a wall so client can touch it for reassurance. Slow and deliberate.', null),

-- FLEXIBILITY AND MOBILITY
('Hip Flexor Stretch', 'Flexibility', 'Mat or chair', 'Half-kneeling position, gently shift weight forward until stretch felt in front of back hip. Hold.', 'Use a chair to hold for balance. Pad the knee with a mat.', null),
('Seated Hamstring Stretch', 'Flexibility', 'Chair', 'Sit tall, extend one leg, flex foot, hinge forward from hips until stretch felt.', 'Do not round the back to reach further — keep spine tall and hinge from hips.', null),
('Chest Opener', 'Flexibility', 'Doorway or wall', 'Place forearm on doorframe, step through until stretch felt across chest and front shoulder.', 'Adjust arm height to where stretch is felt most. Avoid if recent shoulder surgery.', null),
('Thoracic Rotation', 'Flexibility', 'Chair', 'Sit tall, cross arms over chest, rotate side to side from the mid-back. Hips stay facing forward.', 'Important for golf, tennis, and daily rotation movements. Gentle range only.', null),
('Calf Stretch', 'Flexibility', 'Wall', 'Place hands on wall, step one foot back, press heel into floor. Feel the stretch in the calf.', 'Hold 20–30 seconds each side. Important for ankle mobility and fall prevention.', null),

-- COOLDOWN
('Slow Treadmill Walk', 'Cooldown', 'Treadmill', 'Very easy pace, just bringing the heart rate down gradually.', 'Can be done on the floor if no treadmill available.', null),
('Seated Deep Breathing', 'Cooldown', 'Chair', 'Sit comfortably, breathe in slowly for 4 counts, out for 6. Let the body begin to settle.', 'A great way to close every session — signals to the nervous system that work is done.', null),
('Full Body Stretch Sequence', 'Cooldown', 'Mat or chair', 'Move through a gentle sequence of the major muscle groups worked today.', 'Tailor to what was trained. Hold each stretch 20–30 seconds without bouncing.', null);
```

---

## Step 2 — Workout Template Seed Data

Run as part of migration 002. Templates reference exercise names, not IDs, for readability — the app resolves IDs at runtime.

Store templates as JSONB with this structure per exercise:
```json
{
  "exercise_name": "Leg Press",
  "sets": 3,
  "reps": 10,
  "weight": null,
  "duration_sec": null,
  "default_cue": null,
  "order_index": 0
}
```

Templates to seed (global, `trainer_id = null`):

1. **Senior Strength and Balance** — category: strength
   - Warm-up: Treadmill Walk (5 min), Hip Circles (x10 each)
   - Main: Leg Press (3x10), Seated Row Machine (3x10), Single Leg Balance (3x20sec each), Sit to Stand (3x8), Chest Press Machine (2x10), Bird Dog (2x8 each)
   - Cooldown: Seated Hamstring Stretch, Seated Deep Breathing

2. **Upper Body Strength** — category: strength
   - Warm-up: Arm Circles, Stationary Bike (5 min)
   - Main: Chest Press Machine (3x10), Seated Row Machine (3x10), Lat Pulldown (3x10), Dumbbell Lateral Raise (2x12), Face Pull (3x15), Bicep Curl Machine (2x12)
   - Cooldown: Chest Opener, Seated Deep Breathing

3. **Lower Body Strength** — category: strength
   - Warm-up: Stationary Bike (5 min), Standing Hip Hinge (x10)
   - Main: Leg Press (3x10), Seated Leg Curl (3x10), Seated Hip Abduction (3x12), Calf Raise (3x15), Sit to Stand (3x8), Box Step-Up (2x8 each)
   - Cooldown: Hip Flexor Stretch, Seated Hamstring Stretch, Calf Stretch

4. **Balance and Stability Focus** — category: balance
   - Warm-up: Seated March (2 min), Hip Circles
   - Main: Single Leg Balance (4x20sec each), Tandem Stance (3x20sec), Heel to Toe Walk (3x length), Bird Dog (3x8 each), Dead Bug (3x6 each), Step Over (3x)
   - Cooldown: Seated Deep Breathing, Full Body Stretch Sequence

5. **Full Body Beginner** — category: strength
   - Warm-up: Treadmill Walk (5 min), Arm Circles, Hip Circles
   - Main: Leg Press (2x10), Chest Press Machine (2x10), Seated Row Machine (2x10), Sit to Stand (2x8), Single Leg Balance (2x15sec each), Seated Core Twist (2x10 each)
   - Cooldown: Full Body Stretch Sequence, Seated Deep Breathing

6. **Core Stability** — category: core
   - Warm-up: Seated March, Seated Deep Breathing
   - Main: Dead Bug (3x6 each), Bird Dog (3x8 each), Modified Plank (3x20sec), Standing Pallof Press (3x8 each), Seated Core Twist (3x10 each)
   - Cooldown: Thoracic Rotation, Seated Deep Breathing

7. **Machine Circuit** — category: strength
   - Warm-up: Stationary Bike (5 min)
   - Main: Leg Press (3x10), Chest Press Machine (3x10), Seated Row Machine (3x10), Seated Leg Extension (3x10), Seated Leg Curl (3x10), Reverse Fly Machine (3x12), Bicep Curl Machine (2x12)
   - Cooldown: Full Body Stretch Sequence

8. **Mobility and Flexibility** — category: mobility
   - Warm-up: Slow Treadmill Walk (5 min), Arm Circles, Hip Circles
   - Main: Thoracic Rotation (3x10 each), Hip Flexor Stretch (3x30sec each), Chest Opener (3x30sec each), Seated Hamstring Stretch (3x30sec each), Calf Stretch (3x30sec each), Balance Board (3x30sec)
   - Cooldown: Full Body Stretch Sequence, Seated Deep Breathing

9. **Posture and Corrective** — category: corrective
   - Warm-up: Seated March, Arm Circles
   - Main: Face Pull (3x15), Reverse Fly Machine (3x12), Seated Row Machine (3x12), Bird Dog (3x8 each), Chest Opener (3x30sec each), Thoracic Rotation (3x10 each)
   - Cooldown: Chest Opener, Seated Deep Breathing

10. **Light Day / Active Recovery** — category: recovery
    - Warm-up: Slow Treadmill Walk (10 min)
    - Main: Hip Circles (2x10 each), Tandem Stance (3x20sec), Calf Stretch (2x30sec each), Seated Hamstring Stretch (2x30sec each), Chest Opener (2x30sec each), Seated Deep Breathing (5 min)
    - Cooldown: Full Body Stretch Sequence

11. **Dumbbell Focus** — category: strength
    - Warm-up: Stationary Bike (5 min), Arm Circles
    - Main: Goblet Squat (3x10), Dumbbell Row (3x10 each), Incline Dumbbell Press (3x10), Dumbbell Bicep Curl (2x12), Dumbbell Lateral Raise (2x12), Calf Raise (3x15)
    - Cooldown: Full Body Stretch Sequence, Seated Deep Breathing

12. **Return to Routine** — category: recovery
    - Warm-up: Treadmill Walk (8 min), Arm Circles, Hip Circles
    - Main: Leg Press (2x8, light), Chest Press Machine (2x8, light), Seated Row Machine (2x8, light), Single Leg Balance (2x15sec each), Sit to Stand (2x6), Seated Deep Breathing
    - Cooldown: Full Body Stretch Sequence

---

## Step 3 — Workout Builder Page

**`src/app/(dashboard)/clients/[clientId]/workouts/new/page.tsx`**

This page is the most important page in the product. Everything else supports it.

### Mode Toggle

At the top of the page, a clean tab toggle:
- **Fast entry** (default tab)
- **Full builder**

Both tabs visible at all times. Switching between them preserves any data already entered.

Visual spec for the toggle:
- Two options side by side
- Active tab: `bg-bg-primary border border-border-medium` (elevated from background)
- Inactive tab: `bg-bg-secondary text-text-secondary`
- Container: `bg-bg-secondary rounded-lg p-1`
- Full width on mobile, max-width 320px centered on desktop

---

### Fast Entry Mode

**`src/components/workouts/FastEntryMode.tsx`**

The paper replacement. Same speed as a notebook.

Layout — single column, clean:

**Header row:**
- Client name in serif — "Session with [Name]"
- Today's date — auto-filled, editable
- Session focus — short text input, placeholder: "e.g. Upper body, light day"

**Exercise rows:**
Each row contains:
- Exercise name — autocomplete input. As trainer types, matches from the exercise library appear. Trainer can also type a free-form name not in the library.
- Sets — small number input, default: 3
- Reps — small number input, default: 10
- Weight — text input (allows "BW", "light", "65lbs" — not a number field), placeholder: "Weight"
- A drag handle on the left for reordering (lucide `GripVertical` icon)
- A remove button on the right (lucide `X` icon)

Row layout on tablet:
```
[≡] [Exercise name — grows to fill] [Sets] [Reps] [Weight] [×]
```

**Add exercise button:**
- Below the last row
- `btn-ghost` full width
- Text: "+ Add exercise"
- Adds a new blank row, focuses the exercise name input

**Row reordering:**
Use `@dnd-kit/core` and `@dnd-kit/sortable` for drag-to-reorder. Both are installed in Part 2. Use `SortableContext` with `verticalListSortingStrategy` and `useSortable` per row. The drag handle is the `GripVertical` icon — attach `listeners` and `attributes` from `useSortable` to it.

**Save button:**
- `btn-primary` full width below the exercise list
- Text: "Save workout"
- Also shows a "Save and print" option — saves then navigates to the print route

Behavior:
- Minimum one exercise required to save
- Client name and date required
- On save: creates workout with `entry_mode: 'fast'`
- Exercises saved as `workout_exercises` with order_index matching row order
- On success: navigate to `/clients/[clientId]/workouts/[workoutId]`

Fast entry does NOT show:
- Templates
- Session parameters (intensity, equipment, limitations)
- AI suggestions (coming in Increment 4)
- Trainer notes field (available but collapsed under "Add notes" expander)

---

### Full Builder Mode

**`src/components/workouts/FullBuilderMode.tsx`**

For planning ahead or building a more structured session.

**Section 1 — Session parameters (collapsible, expanded by default):**
- Session focus (text input)
- Session date (date input, defaults today)
- Session length (select: 30 min / 45 min / 60 min / 75 min / 90 min)
- Intensity (select: Light / Moderate / Challenging)
- Equipment available today (multi-select chips — same options as client profile equipment preferences, plus "Full gym access")
- Limitations today (text input — "Right knee bothering her today")

**Section 2 — Template selection:**
- Label: "Start from a template" — `overline`
- Horizontal scrollable row of template cards
- Each template card: title, category badge, exercise count
- Tap a template to load its exercises into the builder below
- "Start from scratch" always available — just skips template selection
- Trainer's custom templates appear first in the row with a subtle "Custom" badge

**Template exercise resolution:** Templates store exercises as JSONB with `exercise_name` strings. When a template is loaded, resolve each exercise name to an `exercise_id` by querying the exercise library. If a name matches, populate `exercise_id`. If no match (trainer used a custom name), leave `exercise_id` null and use the name string directly. This resolution happens client-side on template selection before populating the exercise rows.

**Section 3 — Exercise list:**

Same row structure as fast entry, with additions:
- Coaching cue field below the main row — italic placeholder: "Add a coaching cue for this exercise..."
- Modification field — appears as a subtle expandable below the cue, placeholder: "Note any modifications..."
- The exercise name lookup also shows the exercise's `default_cue` when selected — trainer can accept it (tap to populate the cue field) or write their own

Between exercises, a section divider can be inserted:
- "Add section divider" — inserts a labeled divider row (e.g. "Warm-up", "Main set", "Cooldown")
- Dividers are display-only, not saved as exercises

**Section 4 — Trainer notes:**
- Textarea at the bottom
- Placeholder: "Session notes, things to remember, client context..."
- Private — never shown in print output unless trainer chooses

**Save options:**
- "Save workout" — saves and navigates to workout view
- "Save and print" — saves then opens print route in a new tab
- "Save as template" — saves current exercise list as a new custom template (prompts for a title)

---

## Step 4 — Exercise Autocomplete Component

**`src/components/workouts/ExerciseAutocomplete.tsx`**

Used in both builder modes for the exercise name field.

Behavior:
- As trainer types (after 1 character), query exercise library filtered by name
- Search is case-insensitive, matches anywhere in the name
- Results dropdown: max 6 results, ordered by: trainer custom exercises first, then global
- Each result shows: exercise name, category badge, equipment needed
- Trainer can select a result or continue typing to use a custom name
- On selection: populates name field, and in full builder mode, populates the default_cue field if empty
- Dropdown dismisses on selection, on blur, or on Escape key
- Keyboard navigable: arrow keys move through results, Enter selects

API route needed:
**`GET /api/v1/exercises/search?q=[query]`**
```typescript
// Returns global exercises + trainer's custom exercises matching the query
// Trainer custom first, then global, max 10 results
const { data } = await supabase
  .from('exercises')
  .select('id, name, category, equipment_needed, default_cue')
  .or(`trainer_id.is.null,trainer_id.eq.${trainerId}`)
  .ilike('name', `%${query}%`)
  .eq('is_archived', false)
  .order('trainer_id', { nullsLast: true })
  .limit(10)
```

---

## Step 5 — Exercise Substitution Panel

**`src/components/workouts/SubstitutionPanel.tsx`**

Available in both builder modes. Triggered by a swap icon on any exercise row.

Behavior:
- Tapping the swap icon (lucide `RefreshCw`) on an exercise row opens the panel
- Panel slides in from the right on tablet/desktop, bottom sheet on mobile
- Shows alternatives from the same category as the exercise being swapped
- Filters alternatives by equipment available (in full builder mode where equipment is set)
- In Increment 2: alternatives are rule-based (same category), not AI-generated
- Trainer taps an alternative to swap it in — replaces the exercise in the row
- Panel closes after selection

Panel content:
- Title: "Swap [Exercise Name]"
- Subtitle: "Similar exercises — [Category]"
- List of alternatives: name, equipment needed, default cue preview
- "Keep current" option at top to dismiss

API route:
**`GET /api/v1/exercises/substitutes?exerciseId=[id]&category=[category]`**
```typescript
// Returns exercises in the same category, excluding the current one
// Trainer custom first, then global, max 8 results
```

---

## Step 6 — Save Custom Template Flow

When trainer taps "Save as template" in full builder mode:

A small modal appears:
- Title: "Save as template"
- Template name input (required)
- Category select (same options as global templates)
- "Save template" button

On save:
- Creates a `workout_templates` record with `trainer_id` set to current trainer
- Exercises saved as JSONB (same structure as global templates)
- Toast notification: "Template saved — [Template name]"
- Template immediately appears in the template selection row in future sessions

---

## Step 7 — Workout View Page

After saving, trainer lands on the workout view page. This is a read-only summary of the workout.

**`src/app/(dashboard)/clients/[clientId]/workouts/[workoutId]/page.tsx`**

Shows:
- Client name and session date in the header
- Session focus, length, intensity (if set)
- Exercise list with sets/reps/weight and coaching cues
- Trainer notes if present
- Two action buttons:
  - "Print / PDF" — opens print route in new tab
  - "Start session" — navigates to live session view (stubbed in Increment 2, enabled in Increment 3)
  - "Edit workout" — navigates back to builder with this workout pre-loaded

---

## Step 8 — Print Route

**`src/app/(dashboard)/clients/[clientId]/workouts/[workoutId]/print/page.tsx`**

Server-rendered. No app chrome. No navigation. Loads the print stylesheet from Part 1.

This route adds a `no-print` class to everything except the workout sheet content.

Layout of the printed sheet:

```
┌─────────────────────────────────────────────┐
│  [Trainer Business Name — large serif]      │
│  [Trainer Name — smaller]                   │
│                          [Client Name]      │
│                          [Date]             │
│                          [Session Focus]    │
├─────────────────────────────────────────────┤
│  WARM-UP                                    │
│  ─────────────────────────────────────────  │
│  Exercise Name              3 × 10 / 65lbs  │
│  Coaching cue in italics                    │
│                                             │
│  MAIN SET                                   │
│  ─────────────────────────────────────────  │
│  Exercise Name              3 × 10 / 65lbs  │
│  Coaching cue in italics                    │
│  Modification note                          │
│                                             │
│  COOLDOWN                                   │
│  ─────────────────────────────────────────  │
│  ...                                        │
├─────────────────────────────────────────────┤
│  [Trainer note if present — italic]         │
└─────────────────────────────────────────────┘
```

Section grouping logic:
- Exercises with category "Warm-up" or "Cooldown" are grouped under those headers automatically
- Section dividers inserted by the trainer in full builder mode appear as section headers
- All other exercises appear under "Main Set" (or the label of the divider before them)

Print route behavior:
- The print route page must be a client component (`'use client'`) so `window.print()` can be called
- On mount, `window.print()` is called automatically inside a `useEffect` with a 300ms delay to allow fonts to load:
```typescript
useEffect(() => {
  const timer = setTimeout(() => window.print(), 300)
  return () => clearTimeout(timer)
}, [])
```
- A "Print / Save as PDF" button is also visible for manual trigger — with `className="no-print"` so it disappears from the actual print output
- The workout data is fetched server-side in a parent server component and passed as props to this client component

Print stylesheet rules (from Part 1 print section):
- `@page` margin 18mm top/bottom, 16mm left/right
- Trainer name in Playfair Display, large
- Exercise names at 14pt, readable for 65+ year olds
- Cues in italic, secondary color
- Page breaks: `page-break-inside: avoid` on each exercise row

---

## Step 9 — API Routes for Increment 2

**`GET /api/v1/clients/[clientId]/workouts`** — list workouts for client
```
Response: { data: Workout[] }
Ordered by date desc
```

**`POST /api/v1/clients/[clientId]/workouts`** — create workout
```
Body: {
  entry_mode,
  date,
  session_focus?,
  session_length_min?,
  intensity?,
  equipment_available?,
  limitations_today?,
  trainer_notes?,
  exercises: WorkoutExercise[]
}
Response: { data: { workout: Workout, exercises: WorkoutExercise[] } }
Creates workout and all workout_exercises in a single transaction
```

**`GET /api/v1/clients/[clientId]/workouts/[workoutId]`** — get workout with exercises
```
Response: { data: { workout: Workout, exercises: WorkoutExercise[] } }
Validates trainer ownership
```

**`PATCH /api/v1/clients/[clientId]/workouts/[workoutId]`** — update workout
```
Body: Partial workout + exercises array
Replaces all workout_exercises for this workout in a transaction
```

**`GET /api/v1/exercises/search`** — search exercise library
```
Query: ?q=string
Response: { data: Exercise[] }
```

**`GET /api/v1/exercises/substitutes`** — get substitution options
```
Query: ?exerciseId=uuid&category=string
Response: { data: Exercise[] }
```

**`GET /api/v1/templates`** — list templates (global + trainer custom)
```
Response: { data: WorkoutTemplate[] }
Trainer custom templates first
```

**`POST /api/v1/templates`** — save custom template
```
Body: { title, category, exercises: JSONB }
Sets trainer_id to authenticated trainer
Response: { data: WorkoutTemplate }
```

---

## Step 10 — Workout Transaction Helper

Creating a workout and its exercises must be atomic. If the exercises fail to save, the workout record should not exist.

```typescript
// src/lib/workout-transaction.ts
import { createClient } from '@/lib/supabase/server'
import type { Database } from '@/types/database.types'

type WorkoutInsert = Database['public']['Tables']['workouts']['Insert']
type ExerciseInsert = Omit<Database['public']['Tables']['workout_exercises']['Insert'], 'workout_id'>

export async function createWorkoutWithExercises(
  workout: WorkoutInsert,
  exercises: ExerciseInsert[]
): Promise<{ workout: any; exercises: any[] } | { error: string }> {
  const supabase = await createClient()

  // Insert workout
  const { data: workoutData, error: workoutError } = await supabase
    .from('workouts')
    .insert(workout)
    .select()
    .single()

  if (workoutError || !workoutData) {
    return { error: 'Failed to create workout' }
  }

  // Insert all exercises
  const exercisesWithWorkoutId = exercises.map((ex, index) => ({
    ...ex,
    workout_id: workoutData.id,
    order_index: index,
  }))

  const { data: exercisesData, error: exercisesError } = await supabase
    .from('workout_exercises')
    .insert(exercisesWithWorkoutId)
    .select()

  if (exercisesError) {
    // Attempt cleanup — delete the workout if exercises failed
    await supabase.from('workouts').delete().eq('id', workoutData.id)
    return { error: 'Failed to save exercises' }
  }

  return { workout: workoutData, exercises: exercisesData ?? [] }
}
```

---

## Step 11 — Zod Schemas for Increment 2

```typescript
// Add to src/lib/validation.ts

export const WorkoutExerciseSchema = z.object({
  exercise_id: z.string().uuid().optional(),
  name: z.string().min(1),  // free text name, may not match an exercise_id
  sets: z.number().int().min(1).max(20).optional(),
  reps: z.number().int().min(1).max(100).optional(),
  weight: z.string().max(50).optional(),
  duration_sec: z.number().int().min(0).optional(),
  trainer_cue: z.string().max(500).optional(),
  modifications: z.string().max(500).optional(),
  order_index: z.number().int().min(0),
})

export const CreateWorkoutSchema = z.object({
  entry_mode: z.enum(['fast', 'full']),
  date: z.string(),
  session_focus: z.string().max(200).optional(),
  session_length_min: z.number().int().optional(),
  intensity: z.enum(['Light', 'Moderate', 'Challenging']).optional(),
  equipment_available: z.array(z.string()).optional().default([]),
  limitations_today: z.string().max(500).optional(),
  trainer_notes: z.string().optional(),
  program_id: z.string().uuid().optional(),
  exercises: z.array(WorkoutExerciseSchema).min(1),
})

export const SaveTemplateSchema = z.object({
  title: z.string().min(1).max(100),
  category: z.string().min(1),
  exercises: z.array(WorkoutExerciseSchema),
})

export const ExerciseSearchSchema = z.object({
  q: z.string().min(1).max(100),
})
```

---

## Acceptance Criteria

Increment 2 is complete when all of the following are true:

**Exercise library:**
- [ ] All exercises seeded correctly in staging database
- [ ] Global exercises visible to all trainers
- [ ] Exercise search returns relevant results in under 200ms
- [ ] Substitution panel returns exercises from the same category

**Templates:**
- [ ] All 12 templates seeded correctly
- [ ] Templates visible in full builder mode template row
- [ ] Selecting a template loads its exercises into the builder
- [ ] Trainer can save a custom template
- [ ] Custom templates appear first in the template row

**Fast entry mode:**
- [ ] Trainer can add a client workout in under 60 seconds on a tablet (test this manually)
- [ ] Exercise autocomplete works and selects correctly
- [ ] Rows reorder via drag handle
- [ ] Rows remove via X button
- [ ] Save creates workout and workout_exercises correctly
- [ ] Entry mode recorded as 'fast'

**Full builder mode:**
- [ ] Session parameters save correctly
- [ ] Template selection loads exercises
- [ ] Coaching cue field populated from default_cue on exercise selection
- [ ] Section dividers insert and display correctly
- [ ] Save as template works and appears in subsequent sessions
- [ ] Entry mode recorded as 'full'

**Substitution panel:**
- [ ] Opens on swap icon tap
- [ ] Shows alternatives from same category
- [ ] Selection replaces exercise in row
- [ ] Closes after selection

**Print output:**
- [ ] Print route renders with no app chrome
- [ ] Trainer business name and name appear at top
- [ ] Client name and date appear at top right
- [ ] Exercises formatted correctly with sets/reps and coaching cues
- [ ] Section headers (Warm-up / Main Set / Cooldown) appear correctly
- [ ] Output prints cleanly to PDF in Chrome — test manually
- [ ] Output prints cleanly to PDF in Safari — test manually
- [ ] Long workouts (10+ exercises) page-break correctly — no exercise row split across pages
- [ ] Typography is large enough to read comfortably at arm's length

**API:**
- [ ] Workout and exercises created atomically — no orphaned workout records
- [ ] All routes return 401 for unauthenticated requests
- [ ] All routes validate trainer ownership before returning data

---

## What Comes Next

Increment 2 complete → begin Part 5: Increment 3 Build Brief  
Increment 3: Live session view with offline logging, session notes, progress tracking, initial assessment flow, seed data for demo clients.
