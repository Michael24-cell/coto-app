# Coto Trainer App — Full Product & Engineering Plan

**Version:** Working Plan v5 — Club-Buyer Angle Incorporated  
**Status:** Audited against real paper-based trainer workflow and club-as-buyer sales model. Ready to build against.

---

## The One-Line Truth

The trainer is the product. This software makes them faster, sharper, and more premium — without changing how they train.

---

## What This Is

A trainer-first client management and workout programming tool built specifically for personal trainers at private clubs working with older, affluent clients.

The club buys it. The trainers use it daily. The client occasionally sees output from it — a printed workout sheet, a monthly progress report — but never logs in, never manages anything, never knows what stack it runs on. To the client, it just feels like their trainer is exceptionally organized and thoughtful.

This is not a fitness app. It is not a consumer product. It is not an AI trainer. It is not trying to replace anyone.

It is the trainer's paper system, upgraded into a clean, intelligent, premium workflow — sold to the club as a member retention and trainer professionalism tool.

---

## What This Is Not

Getting this wrong early will kill the product. Explicit non-goals for V1:

- Not a mobile app for clients
- Not a marketplace
- Not a scheduling system (separate opportunity — scoped independently)
- Not a payment processor
- Not a nutrition tracker
- Not a social platform
- Not a sports-specific coaching tool yet — defined expansion path only
- Not a medical platform, never makes medical claims

---

## Who We Are Building For

### Primary users — the trainers

Independent or semi-independent personal trainers working the gym floor at Coto de Caza Golf & Racquet Club and similar affluent private community gyms.

**Their current workflow reality:**
- They arrive with a notebook or binder
- Client name at the top of a page, exercises written ahead of time
- Sets and reps scrawled as they go, notes in margins
- That notebook travels everywhere — no battery, no login, no loading, no crashes
- This is the bar the app must beat, not in features, but in feel and speed

**Their world:**
- Experienced with their own training style — the software supports it, never overrides it
- May not be highly technical; the app must work without training or instruction
- Busy, often back-to-back sessions — no time for slow tools mid-day
- Care about looking professional in front of wealthy clientele
- Earn approximately $80/session, range varies — this is a real business for them
- Want to retain clients and justify premium rates
- Their reputation is on the line every session

### The buyer — club management

The fitness director or general manager at the club. This is who approves the spend and signs off on the vendor relationship.

**What they care about:**
- Member retention — members who have an active trainer relationship renew memberships at higher rates
- Trainer professionalism — the quality of the trainer experience reflects on the club's overall premium positioning
- Visibility — some sense of what's happening in the personal training program without micromanaging trainers
- Cost justification — the ROI story must be clear and defensible to whoever is above them
- Low friction adoption — a tool the club pays for that trainers refuse to use is worse than nothing

**Their constraints:**
- The club does not love paying for new things — the ROI story must be airtight before the conversation
- This is one branch of a larger club organization — budget authority may sit above the fitness director
- Any vendor relationship may need sign-off from the parent company

### The end beneficiaries — club members

- Typically 50–75 years old
- Wealthy, accustomed to premium service
- Motivated by quality of life — stability, strength, confidence — not athletic performance
- Value personal attention and visible, tangible results
- Members who feel their trainer is tracking their progress and invested in their goals renew their membership

**Primary device for trainers:** iPad or tablet on the gym floor. App is designed tablet-first. Desktop works for prep and reporting.

**First distribution channel:** Direct relationship. Family connections at Coto. The goal is a club-level pilot — all trainers at the facility using it — not a single trainer adoption.

---

## The Core Problem

### For trainers
They use paper. Paper is the existing behavior. Paper is not broken — it is just limited.

**What paper cannot do:**
- Remember that Susan has a bad right shoulder and hates floor exercises
- Show that her balance hold improved from 8 seconds to 22 seconds over 6 weeks
- Generate a clean, branded workout sheet in 90 seconds
- Notice that her leg press has plateaued for three sessions
- Produce a monthly progress report that makes her feel like she is on a journey
- Give the trainer an at-a-glance view of which clients have gone quiet recently

### For the club
Member retention is the business. Members who train with a coach and receive documented progress are more likely to renew. Members who quietly stop showing up to training sessions are the early signal of membership cancellation. The club currently has no visibility into either of these dynamics. No data on which members are actively training, how often, or whether they're progressing. The trainer's paper system is invisible to the club.

---

## The ROI Story — This Is What Sells It To Management

This is the core business case for the club buyer. Lead with this in any management conversation.

**The retention math:**
A private club membership at a facility like Coto ranges from $200–600/month. If a member who trains regularly is 20% more likely to renew than one who doesn't, retaining even two additional members per year through better trainer-client engagement pays for this tool many times over at any reasonable price point.

**The professionalism angle:**
When a member receives a monthly progress report from their trainer — with real numbers, a goal timeline, and the trainer's name on it — that interaction elevates the perceived quality of the entire club. It is the kind of detail that gets mentioned at dinner. Members at this demographic talk to each other. One strong progress report is a referral.

**The visibility angle:**
The fitness director currently has no data on personal training activity. This tool gives them a simple view: how many active training clients, session volume, which trainers are most active. Not a surveillance tool — just basic operational awareness that currently doesn't exist.

---

## The Paper-to-Digital Transition — The Real Design Challenge

This is the most important section for product design. Every other tool in this space fails here.

**The adoption wall is real.**

Resistance to digital tools rarely stems from a lack of awareness — it is rooted in execution friction. When a system is slower or harder than the existing behavior, people revert. If the app is slower than paper for even one workflow, the trainer goes back to the notebook and the club's investment is wasted.

**The design principles that make this transition work:**

**1. The print sheet is the adoption wedge, not the app.**
The trainer keeps printing. They keep their paper habit. The paper just looks dramatically better and gets generated in 90 seconds instead of being handwritten. No behavior change required — just better paper.

**2. Fast-entry mode alongside the full builder.**
An experienced trainer often walks in knowing exactly what they want to do. Fast-entry mode: select client, type exercises and numbers, save in under 60 seconds. Full builder and AI features are there when wanted, never mandatory.

**3. The onboarding burden must be solved.**
A trainer switching from paper enters every client from scratch. Quick add path: name, one goal, one limitation. That is enough to start. Everything else fills in over time.

**4. The app must work with poor WiFi.**
A gym floor may have patchy connectivity. Session logging must be offline-tolerant — capture data locally, sync when connection returns.

**5. Delayed logging must be graceful.**
Trainers often have back-to-back clients. Opening yesterday's session and adding notes today is a first-class workflow. No blocking prompts, no overdue warnings.

**6. The first session must produce something impressive with minimal data.**
Even with a quick-add level profile, the first AI-generated workout must feel personalized. The AI handles sparse data gracefully.

---

## Positioning

### To trainers
"It turns your paper system into a premium client management experience — without changing how you train."

### To club management
"A tool that makes your trainers look and operate like the best version of themselves — and gives you visibility into member training engagement for the first time."

### The member retention pitch
"Members who receive monthly progress reports from their trainer are significantly more likely to renew their membership. This tool makes generating those reports take three minutes instead of an hour — so your trainers actually do it."

---

## The Core Session Loop

```
Client profile → Build or fast-enter workout → Print / PDF → Live session → Notes → Progress → Report
```

Every feature either directly supports this loop or prepares for expansion. If this loop works fast and cleanly, the product has value. Everything else is additive.

---

## Features — Full V1 Scope

Listed in build order.

---

### 1. Authentication + Trainer Profile

- Email/password login via Supabase Auth
- Trainer profile: name, business name, optional logo upload
- Saved defaults: preferred warmup sequences, cooldown sequences, signature exercises, preferred coaching cues
- Defaults are what make AI output sound like the trainer wrote it
- Row-level security at database layer AND middleware validation on every request — both always

---

### 2. Client Profiles — Quick Add + Full Profile

**Quick add path:**
Three fields only: client name, primary goal in one line, one key limitation. Trainer can build a workout and print a sheet immediately after quick add.

**Full profile:**
- Name, age range
- Primary goals (structured + free text)
- Training frequency and preferred schedule
- Current fitness level
- Equipment preferences
- Exercises they like / dislike or want to avoid
- Injuries and physical limitations
- Pain notes and active caution areas
- Balance and mobility concerns
- Medical flags: conditions, medications
- Emergency contact: name and phone — persistent in session view
- Legal documentation status: PAR-Q on file (checkbox + date), liability waiver on file (checkbox + date)
- Trainer private notes (never shown to client)
- Client status: active / inactive / archived
- `deleted_at` — never hard deleted

---

### 3. Initial Fitness Assessment

Conducted at or before first session. Skippable, completable later.

- Sit-to-stand reps
- Single-leg balance hold, both sides
- Grip strength
- Range of motion observations
- Resting pain level
- Trainer's overall functional notes

Reassessment prompts every 4–6 weeks. Delta between assessments is what makes progress reports meaningful.

---

### 4. Workout Builder — Two Modes

**Fast-entry mode:** Select client, type exercises and numbers, save in under 60 seconds. Paper replacement mode.

**Full builder mode:** Template selection, session parameters, exercise editing with cues, AI suggestions inline, substitution available.

Both modes save to the same data structure. Trainer switches freely.

---

### 5. Exercise Substitution

Available in builder and live session view. One tap opens a swap panel with alternatives respecting client limitations and equipment.

---

### 6. Workout Template Library

Global library tuned for private club older-adult demographic. 12 starting templates. Trainer saves custom templates.

---

### 7. Print / PDF Export

Trainer-branded, large type, no app chrome. Browser print. The adoption wedge — trainer keeps printing, paper just looks better.

---

### 8. Live Session View

Tablet-optimized, dark mode, minimal. Tap-to-complete sets, inline weight/rep logging, rest timer, substitution, offline-tolerant. Emergency contact and medical flags always visible in persistent header.

---

### 9. Session Notes — Flexible Timing

Post-session record. Completable immediately or any time later. No blocking, no nagging. Auto-populated from live logging.

---

### 10. Progress Tracking

Stored per client per session. Simple trend views. One readable number: "Balance hold: 8 sec → 22 sec over 6 weeks."

---

### 11. Program Blocks / Periodization

Trainer creates named 4–8 week phases. Sessions associated with programs. AI context includes program phase — suggestions become significantly smarter.

---

### 12. AI — Three Distinct Layers

**Layer 1: Workout generation** — client profile + trainer defaults + session parameters → structured workout JSON. Trainer always reviews and edits.

**Layer 2: Inline suggestion layer** — reviews last 4–8 sessions, returns 2–3 contextual nudges with plain-language reasons. Trainer accepts, declines, or requests alternatives.

**Layer 3: Progress report drafting** — session logs + metric deltas + goal/timeline + trainer voice → full report draft. Trainer edits before exporting.

Prompt versioning, cost controls, sparse data handling, output guardrails all in place.

---

### 13. Monthly Progress Reports

The member retention weapon. Forward-looking goal timeline section is the most important line: "At your current pace, you are on track to reach [goal] by [date]." AI drafts, trainer edits, output branded with trainer's name.

---

### 14. Client Awareness Dashboard

What a trainer opens Monday morning. Last session, days since, sessions vs goal, quiet client flags, program week, tenure.

---

### 15. Club Admin View — NEW

What the fitness director sees. Simple, not invasive. Justifies the club's spend and gives management the visibility that paper provides zero of.

Shows:
- All trainers at the club and their active client count
- Session volume per trainer this month
- Total active training members at the facility
- Members who haven't had a session in 2+ weeks — the early churn signal
- Progress reports generated this month across all trainers
- No access to individual client health data or session notes — privacy preserved

This view is read-only for management. Trainers cannot see each other's client details. The club admin sees aggregate numbers and flags, not personal training data.

This is the feature that turns a trainer tool sale into a club infrastructure sale.

---

### 16. Trainer Invite Flow — NEW

Replaces the fully manual Supabase dashboard process for multi-trainer deployment.

The fitness director (or whoever manages the account) can:
- Enter a trainer's email address
- System sends an invite link
- Trainer clicks the link, sets a password, and completes their profile
- They are automatically associated with the club's organization

This is the difference between "I'll set it up for each trainer manually" and "here's how you add trainers yourself." For a club deployment it is essential.

---

## Design Principles — Non-Negotiable

**Speed over features, always.**
If any flow takes longer than the paper equivalent, it loses.

**Private club tone, always.**
Language, exercise categories, report voice — everything must feel made for a 60-year-old member at a private club. Generic software feel means it is wrong.

**The trainer's name on everything client-facing.**
Workout sheets, progress reports, any printed output — trainer's brand, always. The app is invisible to the client.

**AI is invisible and assistive, never loud.**
Suggestions are quiet and contextual. The trainer never feels replaced. They feel supported.

**Large, readable output everywhere.**
Printed sheets and reports may be read by clients who are 65+.

**Output reads like a skilled professional wrote it for this specific client.**
Every AI-generated element must pass: could a thoughtful experienced trainer have written this?

**Tablet-first interface.**
Primary context is a trainer on the gym floor with an iPad. Minimum 44px touch targets throughout.

**Forgiving, not demanding.**
Sparse data, delayed notes, skipped assessments — the app works gracefully. Never blocks, never guilt-trips.

**Fast onboarding above all else.**
First session with the app produces a printed workout sheet. Full stop.

---

## Technical Architecture

### Stack

- **Frontend + API routes:** Next.js 14 App Router
- **Database, auth, storage:** Supabase (PostgreSQL)
- **AI:** Anthropic Claude API primary, OpenAI as fallback
- **Async jobs:** Inngest or Supabase Edge Functions with pg_cron
- **Offline session logging:** IndexedDB with sync queue
- **Error monitoring:** Sentry
- **Deployment:** Vercel with branch preview deployments
- **PDF export:** Browser print stylesheet on server-rendered Next.js route

---

### Database Schema

```sql
organizations                          -- NEW: club-level entity
  id, name, slug,
  contact_name, contact_email,
  plan (pilot / standard / enterprise),
  created_at, deleted_at

trainers
  id, organization_id (FK, nullable for solo),
  name, email, business_name, logo_url,
  default_warmup (JSONB), default_cooldown (JSONB),
  preferred_cues (JSONB),
  role (trainer / admin),              -- admin can see club view
  invite_token, invite_accepted_at,    -- for invite flow
  created_at, deleted_at

clients
  id, trainer_id, name, age_range,
  goals (JSONB), fitness_level, training_frequency,
  equipment_preferences (JSONB),
  liked_exercises (JSONB), disliked_exercises (JSONB),
  limitations (JSONB), pain_notes (text),
  medical_flags (JSONB), medications (text),
  emergency_contact_name, emergency_contact_phone,
  parq_on_file (bool), parq_date,
  waiver_on_file (bool), waiver_date,
  trainer_notes (text),
  profile_completeness (enum: minimal / standard / full),
  status (active / inactive / archived),
  created_at, deleted_at

assessments
  id, client_id, trainer_id,
  assessment_type (initial / periodic),
  date, sit_to_stand_reps,
  balance_left_sec, balance_right_sec,
  grip_strength, pain_level,
  rom_notes (text), trainer_notes (text),
  created_at

programs
  id, client_id, trainer_id,
  title, phase_name, goal_description,
  start_date, end_date,
  status (active / completed / paused),
  created_at, deleted_at

exercises
  id, name, category, equipment_needed,
  default_cue (text), modification_notes (text),
  trainer_id (null = global / set = trainer-custom),
  organization_id (null = global / set = club-custom), -- future
  is_archived (bool), created_at

workout_templates
  id, trainer_id (null = global / set = trainer-custom),
  title, category, exercises (JSONB),
  created_at, deleted_at

workouts
  id, client_id, trainer_id, program_id (nullable),
  entry_mode (fast / full),
  date, session_focus, session_length_min, intensity,
  equipment_available (JSONB),
  limitations_today (text),
  trainer_notes (text),
  ai_draft_used (bool),
  created_at, deleted_at

workout_exercises
  id, workout_id, exercise_id,
  sets, reps, weight, duration_sec,
  trainer_cue (text), modifications (text),
  order_index,
  ai_suggested (bool),
  ai_suggestion_accepted (bool),
  ai_suggestion_reason (text),
  ai_suggestion_declined_reason (text, nullable),
  trainer_substitution_exercise_id (FK nullable),
  created_at

session_logs
  id, workout_id, client_id, trainer_id,
  logged_at,
  completed (full / partial / skipped),
  energy_level, pain_notes (text),
  went_well (text), avoid_next (text),
  mobility_observations (text),
  next_focus (text),
  created_at

session_exercise_logs
  id, session_log_id, workout_exercise_id,
  actual_sets, actual_reps, actual_weight,
  modification_made (text),
  pain_noted (bool),
  synced_at (nullable),
  created_at

progress_metrics
  id, client_id,
  metric_name, value, unit, date,
  source (session_log / assessment / manual),
  notes, created_at

progress_reports
  id, client_id, trainer_id,
  period_start, period_end,
  summary (text), goal_description (text),
  goal_target_date, on_track (bool),
  trainer_recommendation (text),
  exported_at, created_at

ai_prompts
  id, call_type (workout_gen / suggestion / report),
  version, prompt_text (text),
  is_active (bool), created_at

ai_logs
  id, trainer_id, client_id,
  call_type, prompt_id (FK),
  tokens_used, response_summary (text),
  accepted (bool),
  profile_completeness_at_call (enum),
  created_at

audit_logs
  id, trainer_id, action,
  table_name, record_id,
  old_value (JSONB), new_value (JSONB),
  ip_address, created_at

feature_flags
  id, trainer_id (null = global / set = trainer-specific),
  feature_name, enabled, created_at
```

**Key schema additions for club-buyer model:**
- `organizations` table added — each club is one organization
- `trainers.organization_id` links trainers to their club
- `trainers.role` distinguishes trainers from club admins
- `trainers.invite_token` and `invite_accepted_at` support the invite flow
- `exercises.organization_id` stubbed for future club-specific exercise libraries
- RLS policies ensure club admins see aggregate data only — no cross-trainer client details

---

### Multi-Tenancy and Security

**Three levels of data access:**

1. **Trainer level** — sees only their own clients, workouts, and sessions
2. **Club admin level** — sees aggregate counts and flags across all trainers in their organization. Never sees individual client health data, session notes, or personal training details
3. **Global** — exercise library and templates visible to all

RLS enforces all three levels. Club admin queries use aggregation — never raw client rows.

---

### Pricing Model

**Not per-trainer SaaS.** The club is the buyer. Flat club license.

**Recommended structure:**
- Pilot: $200–400/month for up to 6 trainers — entry point for the Coto conversation
- Standard: $300–500/month for up to 10 trainers
- Enterprise: custom pricing for parent company multi-location rollout

**The pilot framing for the Coto conversation:**
"Let's run a 90-day pilot. All your trainers get access. At the end of 90 days you'll have real data on session volume, client engagement, and whether your trainers are actually using it. If it's not working, you cancel. If it is, we talk about a longer contract."

This removes the commitment risk from the buyer and gets real usage data that validates the product.

---

### The Parent Company Angle

Coto is one branch of a larger club organization. If the pilot succeeds:

- Document the results: session volume, trainer adoption rate, progress reports generated, any member retention data available
- Present these numbers to whoever manages the broader club group
- The pitch to the parent company is a standardized trainer tool across all locations — one contract, consistent member experience, group pricing

This is the real scale opportunity. Not individual trainers across random gyms — a club group deploying across all locations.

**What this means for the build:** The `organizations` table and multi-tenant architecture are not premature optimization. They are the foundation of the expansion story. Build them correctly from the start.

---

## Build Increments

Each increment is a focused Claude Code session. Sequence is strict.

---

### Pre-Build — Environment Setup

- Supabase project + staging project created
- Full schema with `organizations` table initialized
- Vercel connected, branch deployments active
- Sentry configured
- RLS policies written and manually verified
- `.env` structure documented

---

### Increment 1 — Auth + Trainer Profile + Client Quick Add

Same as before. One addition: trainer profile stores `organization_id` from creation. For the pilot this is set manually — the invite flow comes in Increment 7.

---

### Increment 2 — Workout Builder (Both Modes) + Print Export

No changes from previous plan.

---

### Increment 3 — Live Session View + Session Notes + Progress Tracking + Assessment

No changes from previous plan. Demo seed data loaded here.

---

### Increment 4 — AI Workout Generation + Prompt Infrastructure

No changes from previous plan.

---

### Increment 5 — Program Blocks + AI Suggestion Layer

No changes from previous plan.

---

### Increment 6 — Progress Reports

No changes from previous plan.

---

### Increment 7 — Club Admin View + Trainer Invite Flow + Data Export + Polish

**Expanded from previous plan to include club-buyer features.**

**Club admin view:**
- Separate login experience for club admin role
- Dashboard showing: all trainers, active client counts, session volume this month, members not seen in 2+ weeks, progress reports generated
- Aggregate only — no individual client data visible
- Clean, simple, one page — fitness director opens this once a week

**Trainer invite flow:**
- Admin enters trainer email
- System sends invite link via Supabase Auth email
- Trainer clicks link, sets password, completes profile
- Automatically associated with the organization
- Admin can see invite status (pending / accepted)

**Data export:**
- Trainer exports all their client data as CSV or JSON
- Admin can export aggregate session and engagement data

**Polish:**
- Full tablet UI review
- Error state pass
- Privacy policy page
- Consent at signup

**Done when:** Fitness director can log in, see all trainer activity at a glance, and invite a new trainer without calling anyone.

---

## Demo Strategy

### Demo for a trainer (adoption)

1. Open Linda's profile — goals, limitations, history visible at a glance
2. Hit generate — personalized workout in seconds, respects all limitations
3. Print view — trainer-branded, hand it to anyone at Coto
4. Open Susan's progress report — goal timeline says on track for September
5. Show the live session view — tap to check off sets, medical flags always visible

**Close:** "I can set this up for your real clients in about an hour. You use it exactly the way you already work — the output just looks like this instead of handwritten paper."

### Demo for club management (the sale)

1. Open the club admin view — show all trainers, session volume, active members training
2. Show the "members not seen in 2 weeks" flag — "this is your early churn signal, currently invisible to you"
3. Open a progress report — "this is what your members receive every month from their trainer. This is why they renew."
4. Show the trainer-branded print sheet — "this is what your members are handed during sessions now"
5. Show the invite flow — "adding a new trainer takes 30 seconds"

**Close:** "Let's do a 90-day pilot. All your trainers get access. At the end you'll have real data. If it's not working, you cancel. If it is, we talk about the rest of the locations."

**The number to lead with in the management conversation:**
"One additional member renewal per month at your membership rate pays for this tool for the year. That's the math."

---

## The Class Scheduling Problem — Separate Opportunity

The club currently has a class scheduling system (likely Mindbody or similar) that nobody uses because it's confusing. Members can't easily find what classes are on when. Staff don't use it.

This is a real problem with a clear solution. It is deliberately out of scope for V1 of the trainer app because:
- Different buyer (club operations vs fitness director)
- Different user (members vs trainers)
- Different build (consumer-facing vs trainer-facing)

**The right approach:**
After the trainer app pilot is established, walk into a separate conversation about the class discovery problem. The simplest solution is a clean mobile-friendly webpage showing the week's classes — filterable by type, updatable by staff through a simple CMS, no booking complexity required for V1.

The combination of both products positions you as the person who makes Coto's digital experience work across the facility — a significantly stronger relationship than a single tool vendor.

**Do not build this during the trainer app MVP. Scope it separately after the first conversation with management.**

---

## Business Model

**Pilot pricing for Coto:** $200–400/month flat for all trainers at the facility. 90-day pilot framing removes commitment risk.

**Standard pricing at scale:** $300–500/month per club location.

**Parent company opportunity:** Multi-location contract at group pricing. One deal covers the entire chain.

**The trainer conversation vs the management conversation:**
These are two different sales. The trainer conversation is about adoption — getting trainers to actually use it. The management conversation is about the purchase — getting the club to pay for it. Both need to happen. The trainer demo gets trainers enthusiastic, which makes the management conversation easier. Walk in with at least one trainer who has seen it and is excited about it.

---

## Questions To Answer In Person

Before the management conversation:

**On budget authority:**
Does the fitness director sign off on vendor spend, or does it go above them? What's the threshold where parent company approval is required? Is there an existing budget for trainer tools or does this need new budget?

**On the current system:**
What do trainers currently use besides paper? Has anyone tried to introduce software before and failed? What happened? Is there anything the club is already paying for in this space?

**On trainers:**
How many trainers are currently active at the facility? Are they employees or independent contractors? Independent contractors paying out of pocket for tools is a different dynamic than employees using club-provided software.

**On the class scheduling problem:**
Who owns that system? Is it Mindbody? Does the club pay for it already? Who decided to use it and who complains about it? This tells you whether there's a buyer for a fix.

**On the parent company:**
Who oversees all locations? Is there a corporate technology decision maker? Has any location tried anything like this before?

---

## MVP Success Criteria

### For the trainer
- Generates a workout faster than paper
- Printed output looks more professional than what they currently hand to clients
- Logs session notes without being asked
- Uses the progress report with at least one client
- Says unprompted that another trainer would want this

### For the club
- Fitness director opens the admin view and immediately understands what they're seeing
- At least one progress report generated per trainer per month
- No trainer has reverted to paper-only after 30 days
- Fitness director can articulate the value to whoever is above them

### The product is not working if:
- Any trainer flow takes longer than paper
- Output sounds generic or templated
- The admin view requires explanation to understand
- The club paid for it and trainers aren't using it

---

## What We Are Building, In One Paragraph

A clean, calm, premium tool that makes private club personal trainers look and operate like the best version of themselves — sold to the club as a member retention and trainer professionalism investment. It remembers every client's goals, limitations, and history. It helps trainers build personalized workout plans in minutes. It logs what actually happened during each session. It tells members — with real data — that they are getting better and shows them exactly where they are headed. And it gives club management, for the first time, a simple view of the training activity that drives member retention. The trainer is the product. The club is the buyer. The member's renewal is the outcome.
