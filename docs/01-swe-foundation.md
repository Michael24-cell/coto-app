# Coto Trainer App — Part 2: SWE Foundation

**Version:** 1.0  
**Status:** Final. This is the first document executed in Claude Code before any feature is written.  
**Purpose:** Establish the complete technical foundation. Every increment builds on top of this. Getting this right means never having to tear things down later.

---

## What This Session Produces

By the end of this foundation session you will have:

- Next.js 14 App Router project scaffolded with correct TypeScript config
- Tailwind configured with the design system token integration
- Supabase client configured for both server and client use
- Complete database schema with all migration files
- RLS policies written and tested
- Middleware with trainer_id validation
- Sentry configured for server and client error capture
- Environment variable structure established
- Cross-tenant isolation test written and passing
- Folder and component architecture established
- Optimistic update pattern established
- Error boundary pattern established
- Zero features built — only the foundation

Do not build any UI or features in this session. Foundation only.

---

## Prerequisites (Do Before Starting Claude Code)

These require manual action at supabase.com before the session begins:

1. Create a Supabase project named `coto-trainer-prod`
2. Create a second Supabase project named `coto-trainer-staging`
3. From each project dashboard, copy: Project URL, anon public key, service role key
4. Have these four values ready before opening Claude Code

---

## Step 1 — Project Scaffolding

```bash
npx create-next-app@latest coto-trainer \
  --typescript \
  --tailwind \
  --eslint \
  --app \
  --src-dir \
  --import-alias "@/*"

cd coto-trainer
```

Install all dependencies in one command:

```bash
npm install \
  @supabase/supabase-js \
  @supabase/ssr \
  @sentry/nextjs \
  lucide-react \
  clsx \
  tailwind-merge \
  zod \
  date-fns \
  sonner \
  @dnd-kit/core \
  @dnd-kit/sortable \
  @dnd-kit/utilities
```

Note: fonts are loaded via `next/font/google` in the layout file — no npm package needed. `@supabase/auth-helpers-nextjs` is deprecated and replaced by `@supabase/ssr` — do not install both.

---

## Step 2 — Environment Variables

Create these files exactly. Never commit `.env.local`.

**`.env.example`** — committed to git, no real values:
```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
NEXT_PUBLIC_SENTRY_DSN=
SENTRY_AUTH_TOKEN=
NODE_ENV=
```

**`.env.local`** — never committed, real staging values for development:
```
NEXT_PUBLIC_SUPABASE_URL=your_staging_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_staging_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_staging_service_role_key
NEXT_PUBLIC_SENTRY_DSN=your_sentry_dsn
NODE_ENV=development
```

**Vercel environment variables** — set separately for preview (staging values) and production (prod values) in the Vercel dashboard. Never in code.

**Rule:** `NEXT_PUBLIC_` prefix = safe to expose to browser. Everything else = server only. `SUPABASE_SERVICE_ROLE_KEY` is server only, always. It bypasses RLS. Never use it in client components.

---

## Step 3 — TypeScript Configuration

Strict mode. No escape hatches. Types generated from Supabase schema are the source of truth for all database operations.

**`tsconfig.json`:**
```json
{
  "compilerOptions": {
    "target": "ES2017",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": false,
    "skipLibCheck": true,
    "strict": true,
    "forceConsistentCasingInFileNames": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

After schema is created in Supabase, generate types:
```bash
npx supabase gen types typescript \
  --project-id your_project_id \
  --schema public > src/types/database.types.ts
```

Regenerate this file every time the schema changes. Never edit it manually.

---

## Step 4 — Tailwind Configuration

Integrates the Part 1 design system tokens.

**`tailwind.config.ts`:**
```typescript
import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './src/app/**/*.{ts,tsx}',
    './src/components/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        bg: {
          primary: 'var(--bg-primary)',
          secondary: 'var(--bg-secondary)',
          tertiary: 'var(--bg-tertiary)',
          inverse: 'var(--bg-inverse)',
          'inverse-raised': 'var(--bg-inverse-raised)',
        },
        text: {
          primary: 'var(--text-primary)',
          secondary: 'var(--text-secondary)',
          tertiary: 'var(--text-tertiary)',
          inverse: 'var(--text-inverse)',
          'inverse-secondary': 'var(--text-inverse-secondary)',
        },
        accent: {
          suggestion: 'var(--accent-suggestion)',
          'suggestion-bg': 'var(--accent-suggestion-bg)',
          'suggestion-border': 'var(--accent-suggestion-border)',
          complete: 'var(--accent-complete)',
          'complete-bg': 'var(--accent-complete-bg)',
          'complete-subtle': 'var(--accent-complete-subtle)',
        },
        border: {
          subtle: 'var(--border-subtle)',
          medium: 'var(--border-medium)',
          strong: 'var(--border-strong)',
          inverse: 'var(--border-inverse)',
        },
        status: {
          warning: 'var(--status-warning)',
          'warning-bg': 'var(--status-warning-bg)',
          error: 'var(--status-error)',
          'error-bg': 'var(--status-error-bg)',
        },
      },
      fontFamily: {
        serif: ['var(--font-serif)'],
        sans: ['var(--font-sans)'],
      },
      borderRadius: {
        sm: 'var(--radius-sm)',
        DEFAULT: 'var(--radius-md)',
        md: 'var(--radius-md)',
        lg: 'var(--radius-lg)',
      },
      minHeight: {
        touch: 'var(--touch-target-min)',
      },
      spacing: {
        1: 'var(--space-1)',
        2: 'var(--space-2)',
        3: 'var(--space-3)',
        4: 'var(--space-4)',
        5: 'var(--space-5)',
        6: 'var(--space-6)',
        8: 'var(--space-8)',
        10: 'var(--space-10)',
        12: 'var(--space-12)',
        16: 'var(--space-16)',
      },
      maxWidth: {
        content: 'var(--content-max-width)',
      },
    },
  },
  plugins: [],
}

export default config
```

---

## Step 5 — Folder Structure

Establish this structure before writing any code. Every file has a home. Nothing goes in the wrong place.

```
src/
├── app/                          # Next.js App Router
│   ├── (auth)/                   # Auth route group — no sidebar
│   │   ├── login/
│   │   │   └── page.tsx
│   │   └── layout.tsx
│   ├── (dashboard)/              # Authenticated route group — with sidebar
│   │   ├── clients/
│   │   │   ├── page.tsx          # Client list
│   │   │   ├── new/
│   │   │   │   └── page.tsx      # Quick add + full add
│   │   │   └── [clientId]/
│   │   │       ├── page.tsx      # Client profile
│   │   │       ├── edit/
│   │   │       │   └── page.tsx
│   │   │       ├── assessment/
│   │   │       │   └── page.tsx
│   │   │       └── workouts/
│   │   │           ├── new/
│   │   │           │   └── page.tsx
│   │   │           └── [workoutId]/
│   │   │               ├── page.tsx
│   │   │               ├── session/
│   │   │               │   └── page.tsx  # Live session view
│   │   │               ├── notes/
│   │   │               │   └── page.tsx  # Session notes
│   │   │               └── print/
│   │   │                   └── page.tsx  # Print route
│   │   ├── profile/
│   │   │   ├── setup/
│   │   │   │   └── page.tsx      # First-time trainer profile setup
│   │   │   └── edit/
│   │   │       └── page.tsx      # Edit trainer profile
│   │   └── layout.tsx            # Sidebar layout
│   ├── api/
│   │   └── v1/                   # All API routes versioned
│   │       ├── clients/
│   │       ├── workouts/
│   │       ├── sessions/
│   │       └── ai/
│   ├── globals.css               # CSS variables from Part 1
│   └── layout.tsx                # Root layout with fonts
│
├── components/
│   ├── ui/                       # Primitive components
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   ├── Card.tsx
│   │   ├── Badge.tsx
│   │   ├── Flag.tsx              # Medical and emergency flags
│   │   └── ErrorBoundary.tsx
│   ├── layout/
│   │   ├── Sidebar.tsx
│   │   ├── SidebarNav.tsx
│   │   └── TrainerHeader.tsx     # Trainer name + logo in sidebar
│   ├── clients/
│   │   ├── ClientCard.tsx
│   │   ├── ClientList.tsx
│   │   ├── ClientProfile.tsx
│   │   ├── QuickAddForm.tsx
│   │   └── FullProfileForm.tsx
│   ├── workouts/
│   │   ├── WorkoutBuilder.tsx
│   │   ├── FastEntryMode.tsx
│   │   ├── FullBuilderMode.tsx
│   │   ├── ExerciseRow.tsx
│   │   └── SubstitutionPanel.tsx
│   ├── session/
│   │   ├── SessionShell.tsx      # Dark mode wrapper
│   │   ├── SessionHeader.tsx     # Sticky flags + client name
│   │   ├── ExerciseCard.tsx
│   │   ├── SetRow.tsx
│   │   └── RestTimer.tsx
│   └── print/
│       └── WorkoutSheet.tsx      # Print-only component
│
├── lib/
│   ├── supabase/
│   │   ├── client.ts             # Browser client
│   │   ├── server.ts             # Server client
│   │   └── middleware.ts         # Auth + trainer_id validation
│   ├── utils.ts                  # clsx + twMerge helper
│   ├── offline.ts                # IndexedDB session logging
│   └── optimistic.ts            # Optimistic update helpers
│
├── hooks/
│   ├── useTrainer.ts             # Current trainer context
│   ├── useClient.ts              # Client data + mutations
│   ├── useWorkout.ts             # Workout data + mutations
│   └── useOfflineSync.ts         # Offline queue management
│
├── types/
│   ├── database.types.ts         # Generated from Supabase — never edit manually
│   └── app.types.ts              # App-specific derived types
│
└── middleware.ts                 # Next.js middleware — auth + trainer validation
```

---

## Step 6 — Database Schema Migrations

Create migration files in this order. Run each against the staging Supabase project via the Supabase dashboard SQL editor or CLI.

**Migration 001 — Core tables:**

```sql
-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Organizations (clubs)
-- Each club is one organization. Trainers belong to an organization.
create table public.organizations (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  slug text unique not null,
  contact_name text,
  contact_email text,
  plan text default 'pilot' check (plan in ('pilot', 'standard', 'enterprise')),
  created_at timestamptz default now() not null,
  deleted_at timestamptz
);

-- Trainers
create table public.trainers (
  id uuid primary key default uuid_generate_v4(),
  organization_id uuid references public.organizations(id) on delete set null,
  email text unique not null,
  name text not null,
  business_name text,
  logo_url text,
  role text default 'trainer' check (role in ('trainer', 'admin')),
  invite_token text,
  invite_accepted_at timestamptz,
  default_warmup jsonb default '[]'::jsonb,
  default_cooldown jsonb default '[]'::jsonb,
  preferred_cues jsonb default '{}'::jsonb,
  created_at timestamptz default now() not null,
  deleted_at timestamptz
);

-- Clients
create table public.clients (
  id uuid primary key default uuid_generate_v4(),
  trainer_id uuid not null references public.trainers(id) on delete restrict,
  name text not null,
  age_range text,
  goals jsonb default '[]'::jsonb,
  fitness_level text,
  training_frequency text,
  equipment_preferences jsonb default '[]'::jsonb,
  liked_exercises jsonb default '[]'::jsonb,
  disliked_exercises jsonb default '[]'::jsonb,
  limitations jsonb default '[]'::jsonb,
  pain_notes text,
  medical_flags jsonb default '[]'::jsonb,
  medications text,
  emergency_contact_name text,
  emergency_contact_phone text,
  parq_on_file boolean default false,
  parq_date date,
  waiver_on_file boolean default false,
  waiver_date date,
  trainer_notes text,
  profile_completeness text default 'minimal' check (
    profile_completeness in ('minimal', 'standard', 'full')
  ),
  status text default 'active' check (
    status in ('active', 'inactive', 'archived')
  ),
  created_at timestamptz default now() not null,
  deleted_at timestamptz
);

-- Assessments
create table public.assessments (
  id uuid primary key default uuid_generate_v4(),
  client_id uuid not null references public.clients(id) on delete restrict,
  trainer_id uuid not null references public.trainers(id) on delete restrict,
  assessment_type text default 'initial' check (
    assessment_type in ('initial', 'periodic')
  ),
  date date not null default current_date,
  sit_to_stand_reps integer,
  balance_left_sec integer,
  balance_right_sec integer,
  grip_strength text,
  pain_level integer check (pain_level between 0 and 10),
  rom_notes text,
  trainer_notes text,
  created_at timestamptz default now() not null
);

-- Programs
-- NOTE: Programs table is used in Increment 5. Created now for schema completeness.
-- Do not build any UI for programs in Increments 1–3.
create table public.programs (
  id uuid primary key default uuid_generate_v4(),
  client_id uuid not null references public.clients(id) on delete restrict,
  trainer_id uuid not null references public.trainers(id) on delete restrict,
  title text not null,
  phase_name text,
  goal_description text,
  start_date date,
  end_date date,
  status text default 'active' check (
    status in ('active', 'completed', 'paused')
  ),
  created_at timestamptz default now() not null,
  deleted_at timestamptz
);

-- Exercises (global + trainer-custom)
create table public.exercises (
  id uuid primary key default uuid_generate_v4(),
  trainer_id uuid references public.trainers(id) on delete cascade,
  name text not null,
  category text not null,
  equipment_needed text,
  default_cue text,
  modification_notes text,
  is_archived boolean default false,
  created_at timestamptz default now() not null
);

-- Workout templates
create table public.workout_templates (
  id uuid primary key default uuid_generate_v4(),
  trainer_id uuid references public.trainers(id) on delete cascade,
  title text not null,
  category text,
  exercises jsonb default '[]'::jsonb,
  created_at timestamptz default now() not null,
  deleted_at timestamptz
);

-- Workouts
create table public.workouts (
  id uuid primary key default uuid_generate_v4(),
  client_id uuid not null references public.clients(id) on delete restrict,
  trainer_id uuid not null references public.trainers(id) on delete restrict,
  program_id uuid references public.programs(id) on delete set null,
  entry_mode text default 'full' check (entry_mode in ('fast', 'full')),
  date date not null default current_date,
  session_focus text,
  session_length_min integer,
  intensity text,
  equipment_available jsonb default '[]'::jsonb,
  limitations_today text,
  trainer_notes text,
  ai_draft_used boolean default false,
  created_at timestamptz default now() not null,
  deleted_at timestamptz
);

-- Workout exercises
create table public.workout_exercises (
  id uuid primary key default uuid_generate_v4(),
  workout_id uuid not null references public.workouts(id) on delete cascade,
  exercise_id uuid references public.exercises(id) on delete set null,
  sets integer,
  reps integer,
  weight text,
  duration_sec integer,
  trainer_cue text,
  modifications text,
  order_index integer not null default 0,
  ai_suggested boolean default false,
  ai_suggestion_accepted boolean,
  ai_suggestion_reason text,
  ai_suggestion_declined_reason text,
  trainer_substitution_exercise_id uuid references public.exercises(id) on delete set null,
  created_at timestamptz default now() not null
);

-- Session logs
create table public.session_logs (
  id uuid primary key default uuid_generate_v4(),
  workout_id uuid not null references public.workouts(id) on delete restrict,
  client_id uuid not null references public.clients(id) on delete restrict,
  trainer_id uuid not null references public.trainers(id) on delete restrict,
  logged_at timestamptz default now() not null,
  completed text default 'full' check (
    completed in ('full', 'partial', 'skipped')
  ),
  energy_level integer check (energy_level between 1 and 5),
  pain_notes text,
  went_well text,
  avoid_next text,
  mobility_observations text,
  next_focus text,
  created_at timestamptz default now() not null
);

-- Session exercise logs (what actually happened vs planned)
create table public.session_exercise_logs (
  id uuid primary key default uuid_generate_v4(),
  session_log_id uuid not null references public.session_logs(id) on delete cascade,
  workout_exercise_id uuid references public.workout_exercises(id) on delete set null,
  actual_sets integer,
  actual_reps integer,
  actual_weight text,
  modification_made text,
  pain_noted boolean default false,
  synced_at timestamptz,
  created_at timestamptz default now() not null
);

-- Progress metrics
create table public.progress_metrics (
  id uuid primary key default uuid_generate_v4(),
  client_id uuid not null references public.clients(id) on delete restrict,
  metric_name text not null,
  value numeric not null,
  unit text,
  date date not null default current_date,
  source text default 'manual' check (
    source in ('session_log', 'assessment', 'manual')
  ),
  notes text,
  created_at timestamptz default now() not null
);

-- Progress reports
create table public.progress_reports (
  id uuid primary key default uuid_generate_v4(),
  client_id uuid not null references public.clients(id) on delete restrict,
  trainer_id uuid not null references public.trainers(id) on delete restrict,
  period_start date not null,
  period_end date not null,
  summary text,
  goal_description text,
  goal_target_date date,
  on_track boolean,
  trainer_recommendation text,
  exported_at timestamptz,
  created_at timestamptz default now() not null
);

-- AI prompts (versioned, not hardcoded)
create table public.ai_prompts (
  id uuid primary key default uuid_generate_v4(),
  call_type text not null check (
    call_type in ('workout_gen', 'suggestion', 'report')
  ),
  version integer not null default 1,
  prompt_text text not null,
  is_active boolean default true,
  created_at timestamptz default now() not null,
  unique(call_type, version)
);

-- AI logs
create table public.ai_logs (
  id uuid primary key default uuid_generate_v4(),
  trainer_id uuid not null references public.trainers(id) on delete restrict,
  client_id uuid references public.clients(id) on delete set null,
  call_type text not null,
  prompt_id uuid references public.ai_prompts(id) on delete set null,
  tokens_used integer,
  response_summary text,
  accepted boolean,
  profile_completeness_at_call text,
  created_at timestamptz default now() not null
);

-- Audit logs
-- NOTE: Table exists for future use. Do not implement logging calls in Increments 1–3.
-- Audit logging is added when multi-trainer expansion begins.
create table public.audit_logs (
  id uuid primary key default uuid_generate_v4(),
  trainer_id uuid references public.trainers(id) on delete set null,
  action text not null,
  table_name text not null,
  record_id uuid,
  old_value jsonb,
  new_value jsonb,
  ip_address text,
  created_at timestamptz default now() not null
);

-- Feature flags
create table public.feature_flags (
  id uuid primary key default uuid_generate_v4(),
  trainer_id uuid references public.trainers(id) on delete cascade,
  feature_name text not null,
  enabled boolean default false,
  created_at timestamptz default now() not null,
  unique(trainer_id, feature_name)
);
```

---

## Step 7 — Indexes

Run after migration 001. These are non-negotiable for query performance at scale.

```sql
-- Trainers by organization (for club admin view)
create index idx_trainers_organization_id
  on public.trainers(organization_id)
  where deleted_at is null;

-- Clients by trainer (most common query in the app)
create index idx_clients_trainer_id 
  on public.clients(trainer_id) 
  where deleted_at is null;

-- Workouts by client ordered by date
create index idx_workouts_client_date 
  on public.workouts(client_id, date desc) 
  where deleted_at is null;

-- Workouts by trainer
create index idx_workouts_trainer_id 
  on public.workouts(trainer_id) 
  where deleted_at is null;

-- Session logs by client ordered by logged_at
create index idx_session_logs_client_date 
  on public.session_logs(client_id, logged_at desc);

-- Session logs by workout
create index idx_session_logs_workout_id 
  on public.session_logs(workout_id);

-- Session exercise logs by session
create index idx_session_exercise_logs_session 
  on public.session_exercise_logs(session_log_id);

-- Unsynced session exercise logs (offline sync query)
create index idx_session_exercise_logs_unsynced 
  on public.session_exercise_logs(synced_at) 
  where synced_at is null;

-- Progress metrics by client and date
create index idx_progress_metrics_client_date 
  on public.progress_metrics(client_id, date desc);

-- Assessments by client ordered by date
create index idx_assessments_client_date 
  on public.assessments(client_id, date desc);

-- Active AI prompts by call type
create index idx_ai_prompts_active 
  on public.ai_prompts(call_type) 
  where is_active = true;

-- AI logs by trainer for cost tracking
create index idx_ai_logs_trainer_date 
  on public.ai_logs(trainer_id, created_at desc);

-- Global exercises (trainer_id is null)
create index idx_exercises_global 
  on public.exercises(trainer_id) 
  where trainer_id is null and is_archived = false;

-- Trainer custom exercises
create index idx_exercises_trainer 
  on public.exercises(trainer_id, is_archived) 
  where trainer_id is not null;
```

---

## Step 8 — Row Level Security Policies

Enable RLS on every table, then define policies. This is the exact SQL — not a description of what to write.

```sql
-- Enable RLS on all tables
alter table public.organizations enable row level security;
alter table public.trainers enable row level security;
alter table public.clients enable row level security;
alter table public.assessments enable row level security;
alter table public.programs enable row level security;
alter table public.exercises enable row level security;
alter table public.workout_templates enable row level security;
alter table public.workouts enable row level security;
alter table public.workout_exercises enable row level security;
alter table public.session_logs enable row level security;
alter table public.session_exercise_logs enable row level security;
alter table public.progress_metrics enable row level security;
alter table public.progress_reports enable row level security;
alter table public.ai_logs enable row level security;
alter table public.audit_logs enable row level security;
alter table public.feature_flags enable row level security;
alter table public.ai_prompts enable row level security;

-- ORGANIZATIONS: trainer can read their own org, admin can update
create policy "organizations_members_read" on public.organizations
  for select using (
    exists (
      select 1 from public.trainers t
      where t.organization_id = id
      and t.id = auth.uid()
      and t.deleted_at is null
    )
  );

-- TRAINERS: can only see and edit their own record
-- Admins can also see all trainers in their organization
create policy "trainers_own_record" on public.trainers
  for all using (auth.uid() = id);

create policy "trainers_admin_org_read" on public.trainers
  for select using (
    exists (
      select 1 from public.trainers admin_t
      where admin_t.id = auth.uid()
      and admin_t.role = 'admin'
      and admin_t.organization_id = organization_id
      and admin_t.deleted_at is null
    )
  );

-- CLIENTS: trainer sees only their own clients
create policy "clients_own_trainer" on public.clients
  for all using (
    trainer_id = auth.uid()
    and deleted_at is null
  );

-- ASSESSMENTS: trainer sees only assessments for their clients
create policy "assessments_own_trainer" on public.assessments
  for all using (trainer_id = auth.uid());

-- PROGRAMS: trainer sees only their programs
create policy "programs_own_trainer" on public.programs
  for all using (
    trainer_id = auth.uid()
    and deleted_at is null
  );

-- EXERCISES: trainer sees global exercises + their own custom ones
create policy "exercises_global_or_own" on public.exercises
  for select using (
    trainer_id is null
    or trainer_id = auth.uid()
  );

create policy "exercises_own_trainer_write" on public.exercises
  for insert with check (trainer_id = auth.uid());

create policy "exercises_own_trainer_update" on public.exercises
  for update using (trainer_id = auth.uid());

-- WORKOUT TEMPLATES: trainer sees global + their own
create policy "templates_global_or_own" on public.workout_templates
  for select using (
    (trainer_id is null and deleted_at is null)
    or (trainer_id = auth.uid() and deleted_at is null)
  );

create policy "templates_own_trainer_write" on public.workout_templates
  for insert with check (trainer_id = auth.uid());

create policy "templates_own_trainer_update" on public.workout_templates
  for update using (trainer_id = auth.uid());

-- WORKOUTS: trainer sees only their own
create policy "workouts_own_trainer" on public.workouts
  for all using (
    trainer_id = auth.uid()
    and deleted_at is null
  );

-- WORKOUT EXERCISES: access via workout ownership
create policy "workout_exercises_own_trainer" on public.workout_exercises
  for all using (
    exists (
      select 1 from public.workouts w
      where w.id = workout_id
      and w.trainer_id = auth.uid()
      and w.deleted_at is null
    )
  );

-- SESSION LOGS: trainer sees only their own
create policy "session_logs_own_trainer" on public.session_logs
  for all using (trainer_id = auth.uid());

-- SESSION EXERCISE LOGS: access via session log ownership
create policy "session_exercise_logs_own_trainer" on public.session_exercise_logs
  for all using (
    exists (
      select 1 from public.session_logs sl
      where sl.id = session_log_id
      and sl.trainer_id = auth.uid()
    )
  );

-- PROGRESS METRICS: trainer sees only their clients' metrics
create policy "progress_metrics_own_trainer" on public.progress_metrics
  for all using (
    exists (
      select 1 from public.clients c
      where c.id = client_id
      and c.trainer_id = auth.uid()
      and c.deleted_at is null
    )
  );

-- PROGRESS REPORTS: trainer sees only their own
create policy "progress_reports_own_trainer" on public.progress_reports
  for all using (trainer_id = auth.uid());

-- AI LOGS: trainer sees only their own
create policy "ai_logs_own_trainer" on public.ai_logs
  for all using (trainer_id = auth.uid());

-- AUDIT LOGS: trainer sees only their own
create policy "audit_logs_own_trainer" on public.audit_logs
  for select using (trainer_id = auth.uid());

-- FEATURE FLAGS: trainer sees global flags + their own
create policy "feature_flags_own_trainer" on public.feature_flags
  for select using (
    trainer_id is null
    or trainer_id = auth.uid()
  );

-- AI PROMPTS: readable and writable by authenticated trainers for now
-- Tighten to service-role-only when multi-trainer expansion begins
create policy "ai_prompts_read" on public.ai_prompts
  for select using (auth.role() = 'authenticated');

create policy "ai_prompts_write" on public.ai_prompts
  for insert with check (auth.role() = 'authenticated');

create policy "ai_prompts_update" on public.ai_prompts
  for update using (auth.role() = 'authenticated');
```

---

## Step 9 — Supabase Client Setup

Three separate client configurations. Never mix them up.

**`src/lib/supabase/client.ts`** — browser only:
```typescript
import { createBrowserClient } from '@supabase/ssr'
import type { Database } from '@/types/database.types'

export function createClient() {
  return createBrowserClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  )
}
```

**`src/lib/supabase/server.ts`** — server components and API routes only:
```typescript
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import type { Database } from '@/types/database.types'

export async function createClient() {
  const cookieStore = await cookies()
  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return cookieStore.getAll() },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {}
        },
      },
    }
  )
}
```

**`src/lib/supabase/admin.ts`** — service role, server only, bypasses RLS — use only for admin operations:
```typescript
import { createClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database.types'

// WARNING: This client bypasses RLS. Never expose to browser. Never use in client components.
// Wrapped in a function so the service role key is not evaluated at module import time.
export function createAdminClient() {
  return createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  )
}
```

Usage: `const supabase = createAdminClient()` — call the function, never import a shared instance.

---

## Step 10 — Middleware

Two jobs: redirect unauthenticated users to login, validate trainer_id context on every authenticated request. Both layers, always.

**`src/middleware.ts`:**
```typescript
import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return request.cookies.getAll() },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()

  // Redirect unauthenticated users to login
  if (!user && !request.nextUrl.pathname.startsWith('/login')) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  // Redirect authenticated users away from login
  if (user && request.nextUrl.pathname.startsWith('/login')) {
    const url = request.nextUrl.clone()
    url.pathname = '/clients'
    return NextResponse.redirect(url)
  }

  // Set trainer_id header for all authenticated API routes
  // This is the second enforcement layer — RLS is first
  if (user && request.nextUrl.pathname.startsWith('/api/')) {
    supabaseResponse.headers.set('x-trainer-id', user.id)
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
```

**API route trainer validation helper** — used in every API route handler:
```typescript
// src/lib/supabase/middleware.ts
import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

export async function validateTrainer(request: NextRequest): Promise<{
  trainerId: string
  error?: NextResponse
}> {
  const supabase = await createClient()
  const { data: { user }, error } = await supabase.auth.getUser()

  if (error || !user) {
    return {
      trainerId: '',
      error: NextResponse.json({ error: 'Unauthorized', code: 'AUTH_REQUIRED' }, { status: 401 })
    }
  }

  // Second layer: verify trainer record exists in our DB
  const { data: trainer } = await supabase
    .from('trainers')
    .select('id')
    .eq('id', user.id)
    .single()

  if (!trainer) {
    return {
      trainerId: '',
      error: NextResponse.json({ error: 'Trainer not found', code: 'TRAINER_NOT_FOUND' }, { status: 403 })
    }
  }

  return { trainerId: user.id }
}
```

---

## Step 11 — Error Boundaries

Every major section of the app has an error boundary. A crash in one section never blanks the entire view.

**`src/components/ui/ErrorBoundary.tsx`:**
```typescript
'use client'

import { Component, ReactNode } from 'react'

interface Props {
  children: ReactNode
  fallback?: ReactNode
  section?: string
}

interface State {
  hasError: boolean
  error?: Error
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  componentDidCatch(error: Error, info: { componentStack: string }) {
    // Sentry captures this automatically via the Next.js integration
    console.error(`ErrorBoundary caught in ${this.props.section}:`, error, info)
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback ?? (
        <div className="p-6 rounded-lg border border-status-error bg-status-error-bg">
          <p className="font-sans text-sm text-status-error font-medium">
            Something went wrong in this section.
          </p>
          <button
            onClick={() => this.setState({ hasError: false })}
            className="mt-3 font-sans text-sm text-text-secondary underline"
          >
            Try again
          </button>
        </div>
      )
    }
    return this.props.children
  }
}
```

---

## Step 12 — Optimistic Update Pattern

The pattern for optimistic updates throughout the app: update local state immediately, sync to server in background, roll back on failure. Implement this inline per component using `useState` — the pattern is simple enough that a shared helper adds more complexity than it saves.

Standard pattern to follow in any component that needs optimistic updates:

```typescript
// 1. Capture previous state
const previous = currentState

// 2. Apply update immediately
setState(optimisticValue)

// 3. Sync to server
try {
  await serverMutation()
} catch {
  // 4. Roll back on failure
  setState(previous)
  // Show error to user
}
```

Create `src/lib/optimistic.ts` as an empty file with this pattern documented as a comment. Claude Code implements it inline per component as needed.

---

## Step 13 — Offline Session Logging

IndexedDB stores session exercise logs when offline. Sync queue processes on reconnection.

**`src/lib/offline.ts`:**
```typescript
const DB_NAME = 'coto-trainer-offline'
const DB_VERSION = 1
const STORE_NAME = 'pending-session-logs'

interface PendingLog {
  id: string
  session_log_id: string
  workout_exercise_id: string | null
  actual_sets: number | null
  actual_reps: number | null
  actual_weight: string | null
  modification_made: string | null
  pain_noted: boolean
  created_at: string
}

export async function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION)
    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' })
      }
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

export async function saveLogOffline(log: PendingLog): Promise<void> {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite')
    tx.objectStore(STORE_NAME).put(log)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}

export async function getPendingLogs(): Promise<PendingLog[]> {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly')
    const request = tx.objectStore(STORE_NAME).getAll()
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

export async function clearSyncedLog(id: string): Promise<void> {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite')
    tx.objectStore(STORE_NAME).delete(id)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}
```

---

## Step 14 — Utility Helpers

**`src/lib/utils.ts`:**
```typescript
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

// Use this for all className construction — handles conflicts correctly
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
```

---

## Step 15 — Sentry Setup

```bash
npx @sentry/wizard@latest -i nextjs
```

Follow the wizard. It configures `sentry.client.config.ts`, `sentry.server.config.ts`, and `sentry.edge.config.ts` automatically. After setup, verify by triggering a test error and confirming it appears in the Sentry dashboard before proceeding.

---

## Step 16 — RLS Verification

Rather than a formal test suite (added before multi-trainer expansion), verify RLS manually:

1. In the Supabase dashboard, open the SQL editor for the staging project
2. Create two trainer records with different IDs
3. Create a client record belonging to trainer B
4. Run this query impersonating trainer A:
```sql
select set_config('request.jwt.claims', '{"sub": "trainer-a-uuid"}', true);
select * from public.clients;
```
5. Confirm zero rows are returned — trainer A cannot see trainer B's clients
6. Repeat for `workouts` and `session_logs`
7. Document the result before proceeding to Increment 1

A formal automated test suite is added when the app expands beyond one trainer.

---

## Step 17 — API Route Standard

Every API route follows this exact pattern. No exceptions.

```typescript
// src/app/api/v1/clients/route.ts — example
import { validateTrainer } from '@/lib/supabase/middleware'
import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  // 1. Validate trainer — second enforcement layer after RLS
  const { trainerId, error } = await validateTrainer(request)
  if (error) return error

  // 2. Query using RLS-scoped client — first enforcement layer
  const supabase = await createClient()
  const { data, error: queryError } = await supabase
    .from('clients')
    .select('*')
    .order('created_at', { ascending: false })

  if (queryError) {
    return NextResponse.json(
      { error: 'Failed to fetch clients', code: 'QUERY_ERROR' },
      { status: 500 }
    )
  }

  return NextResponse.json({ data })
}
```

**Consistent error response shape — always:**
```typescript
{ error: string, code: string, details?: unknown }
```

---

## Completion Checklist

Work through this in order. Do not move to Increment 1 until every item is checked.

- [ ] Next.js project scaffolded with correct TypeScript config
- [ ] All dependencies installed
- [ ] `.env.local` created with staging Supabase values
- [ ] `.env.example` committed to git
- [ ] Tailwind configured with design system tokens
- [ ] Folder structure created as specified
- [ ] Migration 001 executed on staging Supabase
- [ ] All indexes created
- [ ] RLS enabled on all tables
- [ ] All RLS policies created
- [ ] Supabase types generated into `database.types.ts`
- [ ] Browser client, server client, and admin client configured
- [ ] Middleware implemented and tested — unauthenticated redirects to login
- [ ] `validateTrainer` helper implemented
- [ ] ErrorBoundary component created
- [ ] Offline IndexedDB helpers created
- [ ] `cn()` utility created
- [ ] Sentry configured, test error confirmed in dashboard
- [ ] RLS manually verified in Supabase SQL editor — trainer A cannot see trainer B data
- [ ] `globals.css` populated with all CSS variables from Part 1
- [ ] Fonts configured in root layout

**When all items are checked: foundation is complete. Open Part 3 — Increment 1 Build Brief.**
