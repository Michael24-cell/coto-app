# Coto Trainer App — Part 3: Increment 1 Build Brief

**Version:** 1.0  
**Prerequisite:** Part 2 foundation completion checklist fully checked off.  
**Status:** Final. Hand this to Claude Code as the complete brief for Increment 1.

---

## What This Increment Produces

By the end of Increment 1 the app has:

- A login screen
- An authenticated app shell with sidebar, trainer branding, and navigation
- A client list view
- A quick add client flow — name, one goal, one limitation, done in under 2 minutes
- A full client profile view with all fields
- A full client edit flow
- Profile completeness tracking with gentle fill-in prompts
- Medical flags and emergency contact always visible when relevant
- Trainer profile setup and edit

Nothing else. No workouts. No AI. No session logging. Just the foundation the trainer touches every day.

---

## Rules For This Session

1. Follow the Part 1 design system exactly. No hardcoded colors. No arbitrary spacing values.
2. Follow the Part 2 folder structure exactly. Every file has a specified home.
3. Every interactive element minimum 44px height.
4. Serif font for headings and client names only. Sans-serif for everything else.
5. Every API route uses `validateTrainer` before touching the database.
6. All data mutations use the optimistic update pattern from Part 2.
7. Every major UI section wrapped in an ErrorBoundary.
8. No features outside this brief. If something seems like it should exist but isn't in this document, skip it and note it for later.

---

## Step 1 — Root Layout and Fonts

**`src/app/layout.tsx`:**

```typescript
import type { Metadata } from 'next'
import { Playfair_Display, DM_Sans } from 'next/font/google'
import './globals.css'

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-serif',
  display: 'swap',
})

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-sans',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'Coto Trainer',
  description: 'Client management for private club personal trainers',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${playfair.variable} ${dmSans.variable}`}>
      <body className="bg-bg-primary text-text-primary antialiased">
        {children}
      </body>
    </html>
  )
}
```

**`src/app/globals.css`** — paste the full CSS variables block from Part 1 here verbatim. All `:root` variables, all component classes, print stylesheet. This file is the single source of truth for all visual tokens.

---

## Step 2 — Auth Route Group

### Login Page

**No sign-up flow in V1 — trainers are created manually:**

Before testing Increment 1, create the trainer account and organization:
1. Go to Supabase dashboard → Authentication → Users → Add user
2. Enter your email and a password
3. Copy the user UUID that Supabase generates
4. Run this in the SQL editor to create the organization and trainer records:
```sql
-- Create the organization (the club)
insert into public.organizations (id, name, slug, contact_name, plan)
values (
  'org-coto-uuid-here',  -- replace with any UUID you generate
  'Coto de Caza Golf & Racquet Club',
  'coto-de-caza',
  'Your Name',
  'pilot'
);

-- Create the trainer record linked to the organization
insert into public.trainers (id, email, name, organization_id, role)
values (
  'your-user-uuid-here',   -- the UUID Supabase Auth generated
  'your@email.com',
  'Your Name',
  'org-coto-uuid-here',    -- matches the organization above
  'admin'                  -- admin role gives access to club view in Increment 7
);
```
5. Now log in via the app with those credentials

**Why this matters:** Every trainer created during the pilot gets linked to this same organization_id. The club admin view in Increment 7 queries by organization — if the organization record doesn't exist from day one, that feature has no data model to work against. Create it now, costs nothing.

**`src/app/(auth)/layout.tsx`:**
```typescript
export default function AuthLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-bg-primary flex items-center justify-center p-6">
      {children}
    </div>
  )
}
```

**`src/app/(auth)/login/page.tsx`:**

Behavior:
- Email input, password input, sign in button
- On success: redirect to `/clients`
- On error: show inline error message below the form, never an alert
- Loading state on the button during submission — text changes to "Signing in..." and button is disabled
- The card has the app name in Playfair Display at the top — large, warm, confident

Visual spec:
- Card: `card-raised` class, max-width 400px, centered
- App name heading: `font-serif text-3xl font-semibold text-text-primary mb-2`
- Subtitle: `font-sans text-sm text-text-secondary mb-8`
- Inputs use the `.input` class from the design system
- Submit button uses `.btn-primary` full width
- Error message: `font-sans text-sm text-status-error mt-3`

Subtitle text: "Private club trainer tools"

```typescript
'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const router = useRouter()
  const supabase = createClient()

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      setError('Invalid email or password. Please try again.')
      setLoading(false)
      return
    }

    router.push('/clients')
    router.refresh()
  }

  return (
    <div className="card-raised w-full max-w-[400px]">
      <h1 className="font-serif text-3xl font-semibold text-text-primary mb-1">
        Coto Trainer
      </h1>
      <p className="font-sans text-sm text-text-secondary mb-8">
        Private club trainer tools
      </p>

      <form onSubmit={handleLogin} className="flex flex-col gap-5">
        <div>
          <label className="input-label" htmlFor="email">
            Email
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input"
            placeholder="you@example.com"
            required
            autoComplete="email"
          />
        </div>

        <div>
          <label className="input-label" htmlFor="password">
            Password
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="input"
            placeholder="••••••••"
            required
            autoComplete="current-password"
          />
        </div>

        {error && (
          <p className="font-sans text-sm text-status-error">{error}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          className={cn('btn-primary w-full', loading && 'opacity-60 cursor-not-allowed')}
        >
          {loading ? 'Signing in...' : 'Sign in'}
        </button>
      </form>
    </div>
  )
}
```

---

## Step 3 — Dashboard Route Group and App Shell

### Trainer Context

Fetch the trainer record once on layout load. Make it available to all child components via React context. Every component that needs trainer data reads from context — no prop drilling, no duplicate fetches.

**`src/hooks/useTrainer.ts`:**
```typescript
'use client'

import { createContext, useContext } from 'react'
import type { Database } from '@/types/database.types'

type Trainer = Database['public']['Tables']['trainers']['Row']

export const TrainerContext = createContext<Trainer | null>(null)

export function useTrainer(): Trainer {
  const trainer = useContext(TrainerContext)
  if (!trainer) throw new Error('useTrainer must be used within TrainerProvider')
  return trainer
}
```

### Dashboard Layout

Fetches trainer on the server. Provides trainer context. Renders sidebar + content area.

**`src/app/(dashboard)/layout.tsx`:**

Behavior:
- Server component — fetches trainer record using server Supabase client
- If trainer not found, redirect to login
- Wraps children in TrainerContext.Provider
- Renders the app shell: sidebar on left, content area on right
- Sidebar collapses to icon-only on tablet (≤1024px) by default

```typescript
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { TrainerContext } from '@/hooks/useTrainer'
import { Sidebar } from '@/components/layout/Sidebar'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: trainer } = await supabase
    .from('trainers')
    .select('*')
    .eq('id', user.id)
    .single()

  if (!trainer) redirect('/login')

  // First-time setup: if trainer has no business_name, redirect to profile setup
  // Use Next.js headers to get the current pathname safely in a server component
  const { headers } = await import('next/headers')
  const headersList = await headers()
  const pathname = headersList.get('x-invoke-path') ?? ''
  const isSetupPage = pathname.includes('/profile/setup')

  if (!trainer.business_name && !isSetupPage) {
    redirect('/profile/setup')
  }

  return (
    <TrainerContext.Provider value={trainer}>
      <div className="app-shell">
        <Sidebar />
        <main className="content-area">
          <div className="content-inner">
            {children}
          </div>
        </main>
      </div>
    </TrainerContext.Provider>
  )
}
```

### Sidebar Component

**`src/components/layout/Sidebar.tsx`:**

Behavior:
- Client component — manages collapsed state
- Starts collapsed on tablet (≤1024px), expanded on desktop
- Collapsed state shows icons only, no text labels
- Trainer name and business name in header, logo if set
- Navigation items: Clients (active), with placeholders for future items
- Sign out button at bottom

Visual spec:
- Sidebar background: `bg-bg-secondary`
- Right border: `border-r border-border-subtle`
- Trainer logo placeholder (if no logo): rounded square with trainer initials, `bg-bg-tertiary text-text-secondary`
- Active nav item: `bg-bg-tertiary text-text-primary font-medium`
- Collapsed width: 64px — icons centered, no text
- Transition: smooth 320ms on collapse/expand

Navigation items for Increment 1:
- Clients — icon: Users

Navigation items stubbed (visible, disabled, tooltip "Coming soon"):
- Dashboard — icon: LayoutDashboard  
- Reports — icon: FileText

```typescript
'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useTrainer } from '@/hooks/useTrainer'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'
import { Users, LayoutDashboard, FileText, LogOut, ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

export function Sidebar() {
  const trainer = useTrainer()
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()

  const [collapsed, setCollapsed] = useState(false)

  // Collapse by default on tablet
  useEffect(() => {
    const handleResize = () => {
      setCollapsed(window.innerWidth <= 1024)
    }
    handleResize()
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  async function handleSignOut() {
    await supabase.auth.signOut()
    router.push('/login')
  }

  const initials = trainer.name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  return (
    <aside className={cn('sidebar', collapsed && 'collapsed')}>
      {/* Trainer branding header */}
      <div className="sidebar-header">
        {trainer.logo_url ? (
          <img
            src={trainer.logo_url}
            alt={trainer.name}
            className="trainer-logo"
          />
        ) : (
          <div className="trainer-logo flex items-center justify-center font-sans text-sm font-semibold text-text-secondary">
            {initials}
          </div>
        )}
        {!collapsed && (
          <div className="min-w-0">
            <p className="trainer-name">{trainer.business_name ?? trainer.name}</p>
            {trainer.business_name && (
              <p className="trainer-business">{trainer.name}</p>
            )}
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-3">
        <Link
          href="/clients"
          className={cn('nav-item', pathname.startsWith('/clients') && 'active')}
        >
          <Users className="nav-icon" />
          {!collapsed && <span>Clients</span>}
        </Link>

        {/* Stubbed — coming soon */}
        <div className={cn('nav-item opacity-40 cursor-not-allowed')} title="Coming soon">
          <LayoutDashboard className="nav-icon" />
          {!collapsed && <span>Dashboard</span>}
        </div>

        <div className={cn('nav-item opacity-40 cursor-not-allowed')} title="Coming soon">
          <FileText className="nav-icon" />
          {!collapsed && <span>Reports</span>}
        </div>
      </nav>

      {/* Collapse toggle + sign out */}
      <div className="border-t border-border-subtle py-3">
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="nav-item w-full"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed
            ? <ChevronRight className="nav-icon" />
            : <><ChevronLeft className="nav-icon" /><span>Collapse</span></>
          }
        </button>

        <button
          onClick={handleSignOut}
          className="nav-item w-full text-text-secondary hover:text-status-error"
        >
          <LogOut className="nav-icon" />
          {!collapsed && <span>Sign out</span>}
        </button>
      </div>
    </aside>
  )
}
```

---

## Step 4 — Client List Page

The first thing a trainer sees after login. Every client visible at a glance.

**`src/app/(dashboard)/clients/page.tsx`:**

Behavior:
- Server component — fetches all active clients for the authenticated trainer
- Sorted by last session date descending (clients with recent sessions at top), then by name
- Shows client cards in a responsive grid
- "Add client" button in the top right — navigates to `/clients/new`
- If no clients yet: empty state with a welcoming message and prominent add button

Visual spec:
- Page title: "Your Clients" — `heading-page font-serif`
- Subtitle showing client count: "3 active clients" — `body-sm text-text-secondary`
- Grid: 1 column on mobile, 2 on tablet, 3 on desktop
- Add client button: `btn-primary` top right of header row

**Client Card** — `src/components/clients/ClientCard.tsx`:

Shows per client:
- Name — `heading-card font-serif` — large, prominent
- Primary goal — `body-sm text-text-secondary` — first goal from goals array
- Last session date — `overline text-text-tertiary` — "Last session: 3 days ago" or "No sessions yet"
- Active medical flags — if `medical_flags` array is not empty, show a small amber warning badge: "Medical flags on file"
- Profile completeness — if `profile_completeness` is 'minimal', show a subtle ghost badge: "Profile incomplete" with a pencil icon
- Status: active clients only shown on this page

Card behavior:
- Full card is clickable — navigates to `/clients/[clientId]`
- Hover: slight shadow elevation, `shadow-md`
- Tap target: the full card area, not just text

```typescript
// ClientCard visual hierarchy
// [Client Name — serif, large]
// [Primary goal — sans, secondary]
// [Last session — overline, tertiary]
// [Medical flag badge if present] [Profile incomplete badge if minimal]
```

---

## Step 5 — Quick Add Client Flow

The adoption entry point. A trainer adds their first client in under 2 minutes. Three fields. Done.

**`src/app/(dashboard)/clients/new/page.tsx`:**

This page has TWO modes toggled by a tab at the top:
- **Quick add** (default, selected on load)
- **Full profile**

### Quick Add Mode

Three fields only:
1. Client name (required)
2. Primary goal — free text, single line, placeholder: "e.g. Feel stronger walking stairs"
3. One key limitation — free text, single line, placeholder: "e.g. Right shoulder, avoid overhead"

One button: "Add client" — `btn-primary` full width

On success:
- Creates client record with `profile_completeness: 'minimal'`
- Goals stored as `[{ text: inputValue, primary: true }]`
- Limitations stored as `[{ text: inputValue }]`
- Redirects to `/clients/[newClientId]` — the client profile page
- Profile page shows a gentle banner: "Add more details to get better AI suggestions" with a link to edit

On error:
- Inline error below the form, never an alert

### Full Profile Mode

All fields organized in logical sections. Trainer can fill in as much or as little as they want — only name is required.

Sections:
1. **Basic info** — name (required), age range (dropdown: Under 40 / 40s / 50s / 60s / 70s / 80+), training frequency (dropdown: 1x/week / 2x/week / 3x/week / As needed), fitness level (dropdown: Beginner / Intermediate / Experienced)

2. **Goals** — repeating field, add up to 5 goals. First goal has a "Primary" badge. Plain text input per goal with an add button and remove button per row.

3. **Preferences** — equipment preferences (multi-select chips: Free weights / Machines / Cables / Resistance bands / Bodyweight / Cardio equipment), exercises they like (tags input), exercises to avoid (tags input)

4. **Health and safety** — this section has a slightly different visual treatment, subtle amber tint on the section background to signal importance without alarming
   - Injuries and limitations (repeating field, same pattern as goals)
   - Pain notes (textarea)
   - Medical flags (repeating field — condition name + brief note)
   - Current medications (textarea — optional, "Used to help AI avoid contraindicated suggestions")
   - Emergency contact name (text input)
   - Emergency contact phone (tel input)
   - PAR-Q on file (checkbox + date field that appears when checked)
   - Liability waiver on file (checkbox + date field that appears when checked)

5. **Trainer notes** — private textarea, placeholder: "Private notes — never shown to client"

On save with any data: `profile_completeness` is calculated automatically:
- `minimal`: name only, or name + 1-2 fields
- `standard`: name + goals + limitations filled
- `full`: all major sections have content

---

## Step 6 — Client Profile View

The trainer's view of a single client. Everything about this person in one place.

**`src/app/(dashboard)/clients/[clientId]/page.tsx`:**

Behavior:
- Server component — fetches client, latest assessment, recent session count
- If client not found or belongs to different trainer: 404
- Edit button in page header navigates to `/clients/[clientId]/edit`
- "New workout" button in page header navigates to `/clients/[clientId]/workouts/new` — stubbed in Increment 1, enabled in Increment 2

### Profile completeness banner

If `profile_completeness` is 'minimal' or 'standard', show a gentle non-intrusive banner at the top:

```
[Pencil icon] Add more details to improve AI workout suggestions  [Complete profile →]
```

- Background: `bg-bg-secondary border border-border-subtle`
- Text: `body-sm text-text-secondary`
- Never a warning color — this is an invitation, not a warning
- Dismissible — trainer can close it, preference stored in localStorage

### Page sections

**1. Header**
- Client name — `heading-page font-serif` — largest text on the page
- Age range + training frequency — `overline text-text-tertiary`
- Status badge (active / inactive / archived) — subtle
- Edit button — `btn-secondary` top right
- New workout button — `btn-primary` top right (stubbed)

**2. Medical and safety panel — always first after header if any flags exist**

If `medical_flags` is non-empty OR `medications` is set:
```
[Amber left border panel]
⚠ Medical flags
[List of flags]
[Medications if set]
```

If `emergency_contact_name` is set:
```
[Red-tinted panel, subtle]
Emergency contact: [Name] — [Phone as tappable link on mobile]
```

These panels are NEVER hidden, NEVER collapsed by default. A trainer looking at this page before a session must see these immediately.

**3. Goals**
- Section title: "Goals" — `overline`
- Primary goal highlighted with a subtle badge
- All goals listed
- If empty: "No goals added yet" — `body-sm text-text-tertiary`

**4. Training preferences**
- Equipment preferences as chips
- Liked exercises as tags
- Exercises to avoid as tags with a subtle red tint
- If all empty: collapsed into a single "No preferences recorded" line

**5. Limitations and injuries**
- Each limitation as a card with the limitation text
- Pain notes if present
- If empty: "No limitations recorded"

**6. Assessment summary**
- If initial assessment exists: shows key numbers inline
  - Sit-to-stand: X reps
  - Balance (left / right): X sec / X sec
  - Pain level at assessment: X/10
  - Assessment date
  - Link: "Update assessment" → `/clients/[clientId]/assessment`
- If no assessment: gentle prompt "No assessment on file — [Record baseline assessment]"

**7. Recent sessions** (stubbed in Increment 1 — shows "No sessions yet")

**8. Trainer notes**
- Displayed only if notes exist
- `body-base text-text-secondary italic`
- Clear visual separation — this is private

---

## Step 7 — Client Edit Flow

**`src/app/(dashboard)/clients/[clientId]/edit/page.tsx`:**

Identical form to full profile mode in the add flow, pre-populated with existing data. Same sections, same field types.

Additional behavior:
- "Archive client" button at the bottom — secondary destructive, sets `status: 'archived'` and `deleted_at`
- Confirmation dialog before archiving: "Archive [Name]? This will remove them from your active client list. You can restore them later."
- Save button: `btn-primary` — "Save changes"
- Cancel button: `btn-ghost` — navigates back to client profile

On save:
- Optimistic update: client data in local state updates immediately
- Server mutation fires in background
- On error: roll back and show inline error
- On success: redirect to `/clients/[clientId]`
- Recalculate and update `profile_completeness` on every save

---

## Step 8 — Initial Assessment Page

**`src/app/(dashboard)/clients/[clientId]/assessment/page.tsx`:**

Clean, focused form. One column. Each test gets its own card.

Fields:
- Date (date input, defaults to today)
- Sit-to-stand reps (number input, label: "30-second sit-to-stand")
- Balance hold left (number input, suffix: "seconds")
- Balance hold right (number input, suffix: "seconds")
- Grip strength (text input, optional, placeholder: "e.g. 28kg left, 32kg right")
- Pain level (segmented control 0–10, not a text input)
- ROM notes (textarea, placeholder: "Range of motion observations...")
- Trainer notes (textarea, placeholder: "Overall functional assessment...")

Assessment type is set automatically:
- If no previous assessment exists for this client: `initial`
- If previous assessment exists: `periodic`

On save:
- Creates new assessment record — never overwrites
- Redirects back to client profile
- Assessment summary section on profile updates to show new numbers

Page header:
- If first assessment: "Initial Assessment — [Client Name]"
- If follow-up: "Follow-up Assessment — [Client Name]" + "Previous: [date of last assessment]"

---

## Step 9 — Trainer Profile Setup

Two scenarios: new trainer with empty profile, existing trainer editing.

New trainer flow is triggered automatically after first login if `business_name` is null — redirects to `/profile/setup` before showing the client list.

**`src/app/(dashboard)/profile/setup/page.tsx`** and **`src/app/(dashboard)/profile/edit/page.tsx`** — same form, different headers.

Fields:
- Display name (required — how it appears on workout sheets and reports)
- Business name (optional — appears larger on printed output, above display name)
- Logo upload (optional — square image, cropped to 1:1)

Tone of this page:
- Header: "Set up your profile"
- Subtext: "Your name appears on every workout sheet and progress report you generate."
- This framing reminds the trainer immediately that their brand is front and center

Logo upload behavior:
- Uploads to Supabase Storage, `trainer-logos` bucket
- Shows preview immediately after selection
- Stores public URL in `trainers.logo_url`
- If no logo: initials avatar used everywhere (already handled in Sidebar)

On save:
- Redirects to `/clients` — the main flow
- Sidebar immediately reflects updated name and logo

---

## Step 10 — API Routes for Increment 1

All routes under `/api/v1/`. All use `validateTrainer`. All return consistent error shape.

### Clients

**`GET /api/v1/clients`** — list all active clients for trainer
```
Response: { data: Client[] }
Query: select * from clients where trainer_id = auth.uid() and deleted_at is null order by created_at desc
```

**`POST /api/v1/clients`** — create client
```
Body: { name, goals?, limitations?, profile_completeness }
Response: { data: Client }
```

**`GET /api/v1/clients/[clientId]`** — get single client
```
Response: { data: Client }
Validates: client.trainer_id === authenticated trainer
```

**`PATCH /api/v1/clients/[clientId]`** — update client
```
Body: Partial<Client>
Response: { data: Client }
Recalculates profile_completeness on every update
```

**`DELETE /api/v1/clients/[clientId]`** — archive client (soft delete)
```
Sets deleted_at = now(), status = 'archived'
Response: { data: { id } }
```

### Assessments

**`POST /api/v1/clients/[clientId]/assessments`** — create assessment
```
Body: assessment fields
Sets assessment_type automatically based on existing records
Response: { data: Assessment }
```

**`GET /api/v1/clients/[clientId]/assessments`** — list assessments for client
```
Response: { data: Assessment[] }
Ordered by date desc
```

### Trainer Profile

**`GET /api/v1/trainer`** — get current trainer profile
```
Response: { data: Trainer }
```

**`PATCH /api/v1/trainer`** — update trainer profile
```
Body: Partial<Trainer>
Response: { data: Trainer }
```

**`POST /api/v1/trainer/logo`** — upload logo
```
Body: FormData with image file
Uploads to Supabase Storage
Returns public URL
Updates trainer.logo_url
Response: { data: { logo_url: string } }
```

---

## Step 11 — Zod Validation Schemas

Every API route validates its input with Zod before touching the database.

```typescript
// src/lib/validation.ts
import { z } from 'zod'

export const QuickAddClientSchema = z.object({
  name: z.string().min(1).max(100),
  goals: z.array(z.object({
    text: z.string().min(1),
    primary: z.boolean().default(false),
  })).optional().default([]),
  limitations: z.array(z.object({
    text: z.string().min(1),
  })).optional().default([]),
})

export const FullClientSchema = z.object({
  name: z.string().min(1).max(100),
  age_range: z.string().optional(),
  goals: z.array(z.object({
    text: z.string(),
    primary: z.boolean().default(false),
  })).optional().default([]),
  fitness_level: z.string().optional(),
  training_frequency: z.string().optional(),
  equipment_preferences: z.array(z.string()).optional().default([]),
  liked_exercises: z.array(z.string()).optional().default([]),
  disliked_exercises: z.array(z.string()).optional().default([]),
  limitations: z.array(z.object({
    text: z.string(),
  })).optional().default([]),
  pain_notes: z.string().optional(),
  medical_flags: z.array(z.object({
    condition: z.string(),
    note: z.string().optional(),
  })).optional().default([]),
  medications: z.string().optional(),
  emergency_contact_name: z.string().optional(),
  emergency_contact_phone: z.string().optional(),
  parq_on_file: z.boolean().optional().default(false),
  parq_date: z.string().optional(),
  waiver_on_file: z.boolean().optional().default(false),
  waiver_date: z.string().optional(),
  trainer_notes: z.string().optional(),
})

export const AssessmentSchema = z.object({
  date: z.string(),
  sit_to_stand_reps: z.number().int().min(0).optional(),
  balance_left_sec: z.number().int().min(0).optional(),
  balance_right_sec: z.number().int().min(0).optional(),
  grip_strength: z.string().optional(),
  pain_level: z.number().int().min(0).max(10).optional(),
  rom_notes: z.string().optional(),
  trainer_notes: z.string().optional(),
})

export const TrainerProfileSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  business_name: z.string().max(100).optional(),
  default_warmup: z.array(z.any()).optional(),
  default_cooldown: z.array(z.any()).optional(),
  preferred_cues: z.record(z.string()).optional(),
})
```

---

## Step 12 — Profile Completeness Calculation

This runs on every client save. It determines what the profile banner shows and how the AI calibrates its output.

```typescript
// src/lib/completeness.ts
import type { Database } from '@/types/database.types'

type Client = Database['public']['Tables']['clients']['Row']

export function calculateCompleteness(
  client: Partial<Client>
): 'minimal' | 'standard' | 'full' {
  const goals = (client.goals as any[]) ?? []
  const limitations = (client.limitations as any[]) ?? []
  const medicalFlags = (client.medical_flags as any[]) ?? []
  const equipmentPrefs = (client.equipment_preferences as any[]) ?? []

  const hasName = Boolean(client.name)
  const hasGoals = goals.length > 0
  const hasLimitations = limitations.length > 0
  const hasEmergencyContact = Boolean(client.emergency_contact_name)
  const hasEquipmentPrefs = equipmentPrefs.length > 0
  const hasTrainerNotes = Boolean(client.trainer_notes)
  const hasMedicalInfo = medicalFlags.length > 0 || Boolean(client.medications)

  if (!hasName) return 'minimal'

  const standardFields = [hasGoals, hasLimitations, hasEmergencyContact]
  const standardScore = standardFields.filter(Boolean).length

  if (standardScore < 2) return 'minimal'

  const fullFields = [hasEquipmentPrefs, hasTrainerNotes, hasMedicalInfo]
  const fullScore = fullFields.filter(Boolean).length

  if (standardScore === 3 && fullScore >= 1) return 'full'
  if (standardScore >= 2) return 'standard'

  return 'minimal'
}
```

---

## Acceptance Criteria

Increment 1 is complete when all of the following are true:

**Auth:**
- [ ] Trainer can log in with email and password
- [ ] Unauthenticated routes redirect to login
- [ ] Authenticated routes redirect away from login
- [ ] Sign out works and clears session

**Trainer profile:**
- [ ] New trainer is redirected to profile setup on first login
- [ ] Trainer name and business name appear in the sidebar header
- [ ] Logo uploads and displays correctly in sidebar
- [ ] Initials avatar shows when no logo is set
- [ ] Trainer can edit their profile at any time

**Client list:**
- [ ] All active clients visible on the client list page
- [ ] Client cards show name, primary goal, last session date
- [ ] Medical flag badge appears on cards with flags
- [ ] Profile incomplete badge appears on minimal profiles
- [ ] Empty state shows when no clients exist
- [ ] Add client button navigates to new client flow

**Quick add:**
- [ ] Trainer can add a client with just name, one goal, one limitation
- [ ] Completes in under 2 minutes from click to redirect
- [ ] Sets profile_completeness to 'minimal'
- [ ] Redirects to client profile on success

**Full profile add and edit:**
- [ ] All fields save and load correctly
- [ ] Goals repeating field adds and removes correctly
- [ ] Limitations repeating field adds and removes correctly
- [ ] Medical flags repeating field adds and removes correctly
- [ ] Equipment preferences multi-select works
- [ ] PAR-Q and waiver checkboxes show date field when checked
- [ ] Profile completeness recalculates correctly on save
- [ ] Archive client soft-deletes correctly

**Client profile view:**
- [ ] Medical flags panel shows if flags exist
- [ ] Emergency contact shows if set
- [ ] Both panels are never hidden or collapsed
- [ ] Assessment summary shows if assessment exists
- [ ] Profile completeness banner shows for minimal/standard profiles
- [ ] Banner is dismissible

**Assessment:**
- [ ] Initial assessment saves correctly
- [ ] Follow-up assessment creates a new record, does not overwrite
- [ ] Assessment type set automatically
- [ ] Profile shows latest assessment numbers

**API routes:**
- [ ] All routes return 401 for unauthenticated requests
- [ ] All routes validate trainer_id — no cross-tenant access possible
- [ ] All routes validate input with Zod — invalid input returns 400
- [ ] All routes return consistent error shape

**Design:**
- [ ] No hardcoded colors anywhere in the codebase
- [ ] All interactive elements minimum 44px height
- [ ] Sidebar collapses correctly on tablet
- [ ] App is usable on a 768px wide tablet viewport
- [ ] Trainer name appears in sidebar on every page

---

## What Comes Next

Increment 1 complete → begin Part 4: Increment 2 Build Brief  
Increment 2: Workout builder (both modes), exercise library, template system, print export  
No AI in Increment 2. Fast-entry mode and full builder mode. Print a workout sheet that looks professional enough to hand to a client at Coto.
