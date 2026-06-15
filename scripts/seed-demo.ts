import { existsSync, readFileSync } from 'fs'
import { join } from 'path'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

// Load .env.local for standalone tsx execution (Next.js does not inject env here).
// Always overwrites process.env — .env.local wins over shell environment variables.
// This prevents stale shell exports (e.g. anon key set as SUPABASE_SERVICE_ROLE_KEY)
// from silently blocking the correct value.
function loadEnvLocal(): void {
  const path = join(process.cwd(), '.env.local')
  if (!existsSync(path)) {
    console.warn(`[env] .env.local not found at: ${path}`)
    return
  }
  let count = 0
  for (const line of readFileSync(path, 'utf8').split('\n')) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const eqIdx = trimmed.indexOf('=')
    if (eqIdx < 1) continue
    const key = trimmed.slice(0, eqIdx).trim()
    const val = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, '')
    if (key) { process.env[key] = val; count++ }
  }
  console.log(`[env] Loaded ${count} variable(s) from .env.local (cwd: ${process.cwd()})`)
}

loadEnvLocal()

if (process.env.NODE_ENV === 'production') {
  console.error('Seed script cannot run in production.')
  process.exit(1)
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

// Confirm key presence without printing values
const skLen = serviceRoleKey?.length ?? 0
console.log(`[env] NEXT_PUBLIC_SUPABASE_URL:    ${supabaseUrl ? 'present' : 'MISSING'}`)
console.log(`[env] SUPABASE_SERVICE_ROLE_KEY:   ${skLen > 0 ? `present (${skLen} chars)` : 'MISSING'}`)

if (!supabaseUrl || !serviceRoleKey) {
  console.error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.')
  console.error('Make sure .env.local is present in the project root.')
  process.exit(1)
}

// Intentionally untyped — seed script, not app runtime
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const supabase: SupabaseClient<any> = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
})

// ─── Fixed UUIDs ─────────────────────────────────────────────────────────────
// All seed entities use pre-assigned UUIDs so every upsert is idempotent.
// The demo trainer's auth UUID is dynamic (see ensureTrainerId below).

const DEMO_ORG_ID = '11111111-1111-1111-1111-000000000001'

const LINDA_ID = '22222222-2222-2222-2222-000000000001'
const SUSAN_ID = '22222222-2222-2222-2222-000000000002'
const BOB_ID   = '22222222-2222-2222-2222-000000000003'

const LINDA_ASS_1 = '33333333-3333-3333-3333-000000000001'
const LINDA_ASS_2 = '33333333-3333-3333-3333-000000000002'
const SUSAN_ASS_1 = '33333333-3333-3333-3333-000000000003'
const SUSAN_ASS_2 = '33333333-3333-3333-3333-000000000004'
const BOB_ASS_1   = '33333333-3333-3333-3333-000000000005'
const BOB_ASS_2   = '33333333-3333-3333-3333-000000000006'

// Two workouts per client — sessions alternate between them
const LINDA_WO_A = '44444444-4444-4444-4444-000000000001' // Balance and Stability
const LINDA_WO_B = '44444444-4444-4444-4444-000000000002' // Strength and Conditioning
const SUSAN_WO_A = '44444444-4444-4444-4444-000000000003' // Upper Body and Core
const SUSAN_WO_B = '44444444-4444-4444-4444-000000000004' // Lower Body and Cardio
const BOB_WO_A   = '44444444-4444-4444-4444-000000000005' // Full Body Circuit A
const BOB_WO_B   = '44444444-4444-4444-4444-000000000006' // Full Body Circuit B

// workout_exercises — 3 per workout, 2 workouts per client = 18 total
const L_WA_E1 = '55555555-5555-5555-5555-000000000001' // Linda WA: Leg Press
const L_WA_E2 = '55555555-5555-5555-5555-000000000002' // Linda WA: Single Leg Balance
const L_WA_E3 = '55555555-5555-5555-5555-000000000003' // Linda WA: Seated Row Machine
const L_WB_E1 = '55555555-5555-5555-5555-000000000004' // Linda WB: Leg Press
const L_WB_E2 = '55555555-5555-5555-5555-000000000005' // Linda WB: Chest Press Machine
const L_WB_E3 = '55555555-5555-5555-5555-000000000006' // Linda WB: Seated Calf Raise
const S_WA_E1 = '55555555-5555-5555-5555-000000000007' // Susan WA: Seated Row Machine
const S_WA_E2 = '55555555-5555-5555-5555-000000000008' // Susan WA: Chest Press Machine
const S_WA_E3 = '55555555-5555-5555-5555-000000000009' // Susan WA: Stationary Bike
const S_WB_E1 = '55555555-5555-5555-5555-000000000010' // Susan WB: Leg Press
const S_WB_E2 = '55555555-5555-5555-5555-000000000011' // Susan WB: Seated Leg Curl
const S_WB_E3 = '55555555-5555-5555-5555-000000000012' // Susan WB: Seated Calf Raise
const B_WA_E1 = '55555555-5555-5555-5555-000000000013' // Bob WA: Leg Press
const B_WA_E2 = '55555555-5555-5555-5555-000000000014' // Bob WA: Chest Press Machine
const B_WA_E3 = '55555555-5555-5555-5555-000000000015' // Bob WA: Seated Row Machine
const B_WB_E1 = '55555555-5555-5555-5555-000000000016' // Bob WB: Leg Press
const B_WB_E2 = '55555555-5555-5555-5555-000000000017' // Bob WB: Leg Curl Machine
const B_WB_E3 = '55555555-5555-5555-5555-000000000018' // Bob WB: Lat Pulldown

// Deterministic UUIDs for session_logs and session_exercise_logs
function sid(client: number, n: number): string {
  return `66666666-6666-6666-${String(client).padStart(4, '0')}-${String(n).padStart(12, '0')}`
}
function eid(client: number, n: number): string {
  return `77777777-7777-7777-${String(client).padStart(4, '0')}-${String(n).padStart(12, '0')}`
}

const L_SESS = Array.from({ length: 12 }, (_, i) => sid(1, i + 1))
const S_SESS = Array.from({ length: 12 }, (_, i) => sid(2, i + 1))
const B_SESS = Array.from({ length: 12 }, (_, i) => sid(3, i + 1))
const L_EL   = Array.from({ length: 12 }, (_, i) => eid(1, i + 1))
const S_EL   = Array.from({ length: 12 }, (_, i) => eid(2, i + 1))
const B_EL   = Array.from({ length: 12 }, (_, i) => eid(3, i + 1))

// ─── Helpers ──────────────────────────────────────────────────────────────────

async function upsert(table: string, rows: object[]): Promise<void> {
  if (rows.length === 0) return
  const { error } = await supabase.from(table).upsert(rows, { onConflict: 'id' })
  if (error) throw new Error(`Upsert into "${table}" failed: ${error.message}`)
}

// Returns the demo org's UUID.
// On first run: inserts and returns DEMO_ORG_ID.
// On subsequent runs: finds the existing org by slug (safe even if id differs from DEMO_ORG_ID).
async function ensureOrgId(): Promise<string> {
  const { data: existing } = await supabase
    .from('organizations')
    .select('id')
    .eq('slug', 'coto-de-caza')
    .maybeSingle()
  if (existing) return existing.id as string
  const { error } = await supabase.from('organizations').insert({
    id: DEMO_ORG_ID,
    name: 'Coto de Caza Golf & Racquet Club',
    slug: 'coto-de-caza',
    plan: 'pilot',
  })
  if (error) throw new Error(`Insert organizations failed: ${error.message}`)
  return DEMO_ORG_ID
}

// Returns the demo trainer's auth UUID.
// On first run: creates the auth user and returns the new UUID.
// On subsequent runs: finds the existing trainer record and returns its UUID.
// Handles the edge case where the auth user exists but the trainer record was deleted.
async function ensureTrainerId(): Promise<string> {
  const { data: existing } = await supabase
    .from('trainers')
    .select('id')
    .eq('email', 'demo@cototrainer.com')
    .maybeSingle()
  if (existing) return existing.id as string

  const { data, error } = await supabase.auth.admin.createUser({
    email: 'demo@cototrainer.com',
    password: 'Demo2026!',
    email_confirm: true,
  })
  if (!error) return data.user.id

  // Auth user already exists but trainer record is missing — look up by email
  const { data: list } = await supabase.auth.admin.listUsers({ perPage: 1000 })
  const found = (list?.users ?? []).find(
    (u: { email?: string; id: string }) => u.email === 'demo@cototrainer.com'
  )
  if (found) return found.id

  throw new Error(`Cannot resolve demo trainer ID: ${error.message}`)
}

// Queries the global exercise library (trainer_id IS NULL) and returns name → id.
// Falls back to empty map if migration 002 hasn't been applied — exercise_id
// will be null for all rows, which is valid but disables substitution panel.
async function buildExerciseMap(): Promise<Map<string, string>> {
  const { data, error } = await supabase
    .from('exercises')
    .select('id, name')
    .is('trainer_id', null)
  if (error || !data) {
    console.warn('[seed] Exercise library not found — exercise_id links will be null. Apply migration 002 first.')
    return new Map()
  }
  const map = new Map<string, string>()
  ;(data as { id: string; name: string }[]).forEach(e => map.set(e.name, e.id))
  console.log(`[seed] Exercise library: ${map.size} global exercises`)
  return map
}

// ─── Main ─────────────────────────────────────────────────────────────────────

async function seed(): Promise<void> {
  console.log('Seeding demo data...\n')

  // 1. Organization — idempotent by slug (handles prior partial runs with any org id)
  const orgId = await ensureOrgId()
  console.log('✓ Organization')

  // 2. Auth user + trainer record
  const trainerId = await ensureTrainerId()
  await upsert('trainers', [{
    id: trainerId,
    email: 'demo@cototrainer.com',
    name: 'Michael Torres',
    business_name: 'Torres Personal Training',
    role: 'admin',
    organization_id: orgId,
  }])
  console.log(`✓ Trainer  (id: ${trainerId})`)

  // 3. Clients
  const parqDate = '2026-03-04'
  await upsert('clients', [
    {
      id: LINDA_ID,
      trainer_id: trainerId,
      name: 'Linda Hargrove',
      age_range: '60s',
      fitness_level: 'beginner',
      training_frequency: '2x/week',
      equipment_preferences: ['Machines', 'Resistance bands'],
      goals: [
        { text: "Feel steadier on my feet — my balance has been worrying me", primary: true },
        { text: "Stay active for my grandchildren" },
      ],
      limitations: [
        { text: "Mild osteoporosis — avoid high impact and heavy axial loading" },
        { text: "Left knee replacement 18 months ago — monitor for swelling" },
      ],
      medical_flags: [
        { condition: "Osteoporosis", note: "Cleared for resistance training by Dr. Patel" },
      ],
      emergency_contact_name: 'Robert Hargrove',
      emergency_contact_phone: '(949) 555-0142',
      parq_on_file: true,
      parq_date: parqDate,
      waiver_on_file: true,
      waiver_date: parqDate,
      status: 'active',
      profile_completeness: 'full',
    },
    {
      id: SUSAN_ID,
      trainer_id: trainerId,
      name: 'Susan Whitfield',
      age_range: '70s',
      fitness_level: 'intermediate',
      training_frequency: '2x/week',
      equipment_preferences: ['Machines', 'Free weights'],
      liked_exercises: ['Seated Row Machine', 'Leg Press', 'Stationary Bike'],
      disliked_exercises: ['Floor exercises', 'Dead Bug', 'Bird Dog'],
      goals: [
        { text: "Feel confident walking 18 holes — I want to finish the back nine without being exhausted", primary: true },
        { text: "Improve my posture — my husband says I'm starting to hunch" },
      ],
      limitations: [
        { text: "Right shoulder impingement — no overhead pressing" },
        { text: "Prefers not to get on the floor" },
      ],
      medical_flags: [],
      emergency_contact_name: 'James Whitfield',
      emergency_contact_phone: '(949) 555-0198',
      parq_on_file: true,
      parq_date: parqDate,
      waiver_on_file: true,
      waiver_date: parqDate,
      status: 'active',
      profile_completeness: 'full',
      trainer_notes: "Very competitive — loves to see numbers go up. Reference her golf game often. Do not schedule floor exercises.",
    },
    {
      id: BOB_ID,
      trainer_id: trainerId,
      name: 'Bob Callahan',
      age_range: '70s',
      fitness_level: 'beginner',
      training_frequency: '1x/week',
      equipment_preferences: ['Machines'],
      goals: [
        { text: "Get strong enough to carry my own golf bag again", primary: true },
        { text: "Lose some of this belly — doctor mentioned my blood pressure" },
      ],
      limitations: [
        { text: "Type 2 diabetes — monitor energy levels, have glucose tabs available" },
        { text: "Lower back stiffness — avoid loaded forward bending" },
      ],
      medical_flags: [
        { condition: "Type 2 diabetes", note: "Has glucose tablets in his bag. Watch for signs of hypoglycemia during longer sessions." },
      ],
      medications: 'Metformin 500mg',
      emergency_contact_name: 'Carol Callahan',
      emergency_contact_phone: '(949) 555-0267',
      parq_on_file: true,
      parq_date: parqDate,
      waiver_on_file: true,
      waiver_date: parqDate,
      status: 'active',
      profile_completeness: 'full',
      trainer_notes: "Comes in every Tuesday at 10am. Always says he is fine — push a little harder than he lets on. Watch energy in the last 15 minutes.",
    },
  ])
  console.log('✓ Clients (Linda, Susan, Bob)')

  // 4. Assessments — initial (6+ weeks ago) + follow-up (today)
  await upsert('assessments', [
    {
      id: LINDA_ASS_1, client_id: LINDA_ID, trainer_id: trainerId,
      date: '2026-04-21', assessment_type: 'initial',
      sit_to_stand_reps: 8, balance_left_sec: 7, balance_right_sec: 6, pain_level: 3,
      trainer_notes: 'Nervous about falling. Very motivated. Good attitude.',
    },
    {
      id: LINDA_ASS_2, client_id: LINDA_ID, trainer_id: trainerId,
      date: '2026-06-04', assessment_type: 'periodic',
      sit_to_stand_reps: 12, balance_left_sec: 14, balance_right_sec: 11, pain_level: 1,
      trainer_notes: 'Remarkable improvement in confidence and balance. Left knee holding up well.',
    },
    {
      id: SUSAN_ASS_1, client_id: SUSAN_ID, trainer_id: trainerId,
      date: '2026-04-20', assessment_type: 'initial',
      sit_to_stand_reps: 14, balance_left_sec: 12, balance_right_sec: 15, pain_level: 2,
      trainer_notes: 'Fit and motivated. Right shoulder is the main limiter. Avoids floor work strongly.',
    },
    {
      id: SUSAN_ASS_2, client_id: SUSAN_ID, trainer_id: trainerId,
      date: '2026-06-04', assessment_type: 'periodic',
      sit_to_stand_reps: 18, balance_left_sec: 19, balance_right_sec: 22, pain_level: 1,
      trainer_notes: 'Significant improvement. She mentioned she finished 18 holes last weekend and felt great.',
    },
    {
      id: BOB_ASS_1, client_id: BOB_ID, trainer_id: trainerId,
      date: '2026-03-15', assessment_type: 'initial',
      sit_to_stand_reps: 10, balance_left_sec: 9, balance_right_sec: 11, pain_level: 2,
      trainer_notes: 'Deconditioned but eager. Lower back is the main concern. Diabetes well-managed.',
    },
    {
      id: BOB_ASS_2, client_id: BOB_ID, trainer_id: trainerId,
      date: '2026-06-04', assessment_type: 'periodic',
      sit_to_stand_reps: 13, balance_left_sec: 15, balance_right_sec: 14, pain_level: 2,
      trainer_notes: 'Steady progress. He mentioned his doctor reduced his blood pressure medication at his last checkup.',
    },
  ])
  console.log('✓ Assessments (2 per client)')

  // 5. Workouts — 2 per client, sessions alternate between them
  await upsert('workouts', [
    { id: LINDA_WO_A, trainer_id: trainerId, client_id: LINDA_ID, date: '2026-04-23', session_focus: 'Balance and Stability', entry_mode: 'full', session_length_min: 50 },
    { id: LINDA_WO_B, trainer_id: trainerId, client_id: LINDA_ID, date: '2026-04-26', session_focus: 'Strength and Conditioning', entry_mode: 'full', session_length_min: 50 },
    { id: SUSAN_WO_A, trainer_id: trainerId, client_id: SUSAN_ID, date: '2026-04-21', session_focus: 'Upper Body and Core', entry_mode: 'full', session_length_min: 55 },
    { id: SUSAN_WO_B, trainer_id: trainerId, client_id: SUSAN_ID, date: '2026-04-24', session_focus: 'Lower Body and Cardio', entry_mode: 'full', session_length_min: 50 },
    { id: BOB_WO_A,   trainer_id: trainerId, client_id: BOB_ID,   date: '2026-03-17', session_focus: 'Full Body Circuit A', entry_mode: 'full', session_length_min: 45 },
    { id: BOB_WO_B,   trainer_id: trainerId, client_id: BOB_ID,   date: '2026-03-24', session_focus: 'Full Body Circuit B', entry_mode: 'full', session_length_min: 45 },
  ])
  console.log('✓ Workouts (2 per client)')

  // 6. Workout exercises — 3 per workout
  // exercise_id links each row to the global library so the substitution panel
  // can fetch alternatives. 'Seated Calf Raise' and 'Leg Curl Machine' are
  // renamed to their library spellings ('Calf Raise', 'Seated Leg Curl').
  // Renamed IDs (L_WB_E3, S_WB_E3, B_WB_E2) are not referenced in
  // session_exercise_logs, so the rename is safe for existing data.
  const exerciseMap = await buildExerciseMap()
  const ex = (name: string) => exerciseMap.get(name) ?? null
  await upsert('workout_exercises', [
    // Linda WA — Balance Focus
    { id: L_WA_E1, workout_id: LINDA_WO_A, exercise_id: ex('Leg Press'),          name: 'Leg Press',          sets: 3, reps: 12, weight: '45lbs',  order_index: 0, trainer_cue: 'Press through your heels, keep your back flat against the pad.' },
    { id: L_WA_E2, workout_id: LINDA_WO_A, exercise_id: ex('Single Leg Balance'), name: 'Single Leg Balance', sets: 3, duration_sec: 20,            order_index: 1, trainer_cue: 'Soft knee, find a spot on the wall to focus on.' },
    { id: L_WA_E3, workout_id: LINDA_WO_A, exercise_id: ex('Seated Row Machine'), name: 'Seated Row Machine', sets: 3, reps: 12, weight: '30lbs',  order_index: 2, trainer_cue: 'Pull elbows back, squeeze shoulder blades together at the end.' },
    // Linda WB — Strength
    { id: L_WB_E1, workout_id: LINDA_WO_B, exercise_id: ex('Leg Press'),          name: 'Leg Press',          sets: 3, reps: 12, weight: '45lbs',  order_index: 0, trainer_cue: 'Press through your heels, keep your back flat against the pad.' },
    { id: L_WB_E2, workout_id: LINDA_WO_B, exercise_id: ex('Chest Press Machine'),name: 'Chest Press Machine',sets: 3, reps: 12, weight: '30lbs',  order_index: 1, trainer_cue: "Push straight out, don't lock elbows at the top." },
    { id: L_WB_E3, workout_id: LINDA_WO_B, exercise_id: ex('Calf Raise'),         name: 'Calf Raise',         sets: 3, reps: 15,                   order_index: 2, trainer_cue: 'Full range — all the way up on your toes, all the way down.' },
    // Susan WA — Upper Body
    { id: S_WA_E1, workout_id: SUSAN_WO_A, exercise_id: ex('Seated Row Machine'), name: 'Seated Row Machine', sets: 3, reps: 12, weight: '45lbs',  order_index: 0, trainer_cue: 'Sit tall, pull to your belly button, hold for one second.' },
    { id: S_WA_E2, workout_id: SUSAN_WO_A, exercise_id: ex('Chest Press Machine'),name: 'Chest Press Machine',sets: 3, reps: 12, weight: '35lbs',  order_index: 1, trainer_cue: 'No overhead range — stay below shoulder height.' },
    { id: S_WA_E3, workout_id: SUSAN_WO_A, exercise_id: ex('Stationary Bike'),    name: 'Stationary Bike',    sets: 1, duration_sec: 600,            order_index: 2, trainer_cue: 'Moderate pace, resistance 5. Steady cadence.' },
    // Susan WB — Lower Body
    { id: S_WB_E1, workout_id: SUSAN_WO_B, exercise_id: ex('Leg Press'),          name: 'Leg Press',          sets: 3, reps: 12, weight: '50lbs',  order_index: 0, trainer_cue: "Drive through the heels. Full extension but don't lock out." },
    { id: S_WB_E2, workout_id: SUSAN_WO_B, exercise_id: ex('Seated Leg Curl'),    name: 'Seated Leg Curl',    sets: 3, reps: 12, weight: '30lbs',  order_index: 1, trainer_cue: 'Slow and controlled on the way back up.' },
    { id: S_WB_E3, workout_id: SUSAN_WO_B, exercise_id: ex('Calf Raise'),         name: 'Calf Raise',         sets: 3, reps: 15,                   order_index: 2, trainer_cue: 'Full range — top and bottom.' },
    // Bob WA — Full Body A
    { id: B_WA_E1, workout_id: BOB_WO_A,   exercise_id: ex('Leg Press'),          name: 'Leg Press',          sets: 3, reps: 10, weight: '55lbs',  order_index: 0, trainer_cue: 'Feet hip-width. Push through heels. Back stays on the pad.' },
    { id: B_WA_E2, workout_id: BOB_WO_A,   exercise_id: ex('Chest Press Machine'),name: 'Chest Press Machine',sets: 3, reps: 10, weight: '40lbs',  order_index: 1, trainer_cue: 'Slow and steady — control the weight on the way back.' },
    { id: B_WA_E3, workout_id: BOB_WO_A,   exercise_id: ex('Seated Row Machine'), name: 'Seated Row Machine', sets: 3, reps: 10, weight: '40lbs',  order_index: 2, trainer_cue: 'Sit tall. Pull elbows back, squeeze at the end.' },
    // Bob WB — Full Body B
    { id: B_WB_E1, workout_id: BOB_WO_B,   exercise_id: ex('Leg Press'),          name: 'Leg Press',          sets: 3, reps: 10, weight: '55lbs',  order_index: 0, trainer_cue: 'Feet hip-width. Push through heels. Back stays on the pad.' },
    { id: B_WB_E2, workout_id: BOB_WO_B,   exercise_id: ex('Seated Leg Curl'),    name: 'Seated Leg Curl',    sets: 3, reps: 10, weight: '30lbs',  order_index: 1, trainer_cue: "Curl slowly, don't let the weight slam down." },
    { id: B_WB_E3, workout_id: BOB_WO_B,   exercise_id: ex('Lat Pulldown'),       name: 'Lat Pulldown',       sets: 3, reps: 10, weight: '50lbs',  order_index: 2, trainer_cue: 'Pull to your chest, lean back slightly. No swinging.' },
  ])
  console.log('✓ Workout exercises')

  // 7. Session logs — 12 per client, all completed
  // Linda: 2x/week over 6 weeks (2026-04-23 → 2026-05-31)
  const lindaDates = [
    '2026-04-23', '2026-04-26', '2026-04-30', '2026-05-03',
    '2026-05-07', '2026-05-10', '2026-05-14', '2026-05-17',
    '2026-05-21', '2026-05-24', '2026-05-28', '2026-05-31',
  ]
  await upsert('session_logs', lindaDates.map((date, i) => ({
    id: L_SESS[i],
    client_id: LINDA_ID,
    trainer_id: trainerId,
    workout_id: i % 2 === 0 ? LINDA_WO_A : LINDA_WO_B,
    completed: 'full',
    logged_at: `${date}T10:00:00.000Z`,
    energy_level: [3, 3, 2, 4, 4, 4, 4, 5, 4, 5, 5, 5][i],
    went_well: [
      'She completed all three sets on the leg press — first time without stopping.',
      'Balance drills went smoothly. She held the single-leg stance longer than last week.',
      'Upper body work felt strong. She surprised herself on the row machine.',
      'Great session. She said she felt steadier on the stairs at home this week.',
      "Energy was high — added 5lbs to the leg press. She didn't notice until after.",
      'She walked in smiling today — said she felt more confident on the stairs at home.',
      'Balance work is getting noticeably easier — held single-leg for 12 seconds today.',
      'Mentioned she played with her grandchildren at the park without worrying about falling.',
      'Leg press at 55lbs felt easy. Good time to push next session.',
      'She said her balance feels better than it has in years. Great attitude.',
      'Left knee holding up well — no swelling noted. Increased range on all exercises.',
      'Best session yet. Strong throughout. Ready to add more challenge next cycle.',
    ][i],
    pain_notes: i === 2
      ? 'Left knee a little puffy — kept everything light and focused on upper body and balance.'
      : null,
    next_focus: [
      null, null, null, 'Try bumping leg press to 50lbs',
      null, null, 'Continue single-leg balance — add arm movement', null,
      'Try 55lbs on leg press', null, 'Continue progressing weight across all machines', null,
    ][i],
  })))

  // Susan: 2x/week over 6 weeks (2026-04-21 → 2026-05-29)
  const susanDates = [
    '2026-04-21', '2026-04-24', '2026-04-28', '2026-05-01',
    '2026-05-05', '2026-05-08', '2026-05-12', '2026-05-15',
    '2026-05-19', '2026-05-22', '2026-05-26', '2026-05-29',
  ]
  await upsert('session_logs', susanDates.map((date, i) => ({
    id: S_SESS[i],
    client_id: SUSAN_ID,
    trainer_id: trainerId,
    workout_id: i % 2 === 0 ? SUSAN_WO_A : SUSAN_WO_B,
    completed: 'full',
    logged_at: `${date}T09:00:00.000Z`,
    energy_level: [4, 4, 4, 4, 5, 4, 5, 5, 5, 4, 5, 5][i],
    went_well: [
      'Focused on form. She adapted to all the machines quickly — experienced client.',
      'She noticed her row numbers right away. Very motivated by tracking her progress.',
      'She told me she walked the back nine without a cart last Saturday — first time in two years.',
      'Shoulder feeling good. She completed all sets with great form.',
      "Strong day. She's clearly been working at home too.",
      "She mentioned she's been doing the band exercises at home. Rows at 55lbs today.",
      'Good focus. Row machine is clearly her favorite — kept asking to do more sets.',
      'Very strong session. All exercises up in weight from last session.',
      'She mentioned her golf game has improved noticeably. Great motivation for her.',
      "Shoulder feeling great — she's been doing the band exercises at home.",
      'Excellent session. Rows at 60lbs — she was thrilled. Added posture cues throughout.',
      'Best session of the cycle. Talked about progressing to free weights for some moves.',
    ][i],
    pain_notes: null,
  })))

  // Bob: 1x/week over 12 weeks (2026-03-17 → 2026-06-02)
  const bobDates = [
    '2026-03-17', '2026-03-24', '2026-03-31', '2026-04-07',
    '2026-04-14', '2026-04-21', '2026-04-28', '2026-05-05',
    '2026-05-12', '2026-05-19', '2026-05-26', '2026-06-02',
  ]
  await upsert('session_logs', bobDates.map((date, i) => ({
    id: B_SESS[i],
    client_id: BOB_ID,
    trainer_id: trainerId,
    workout_id: i % 2 === 0 ? BOB_WO_A : BOB_WO_B,
    completed: 'full',
    logged_at: `${date}T10:00:00.000Z`,
    energy_level: [3, 3, 4, 3, 4, 4, 4, 4, 4, 5, 5, 5][i],
    went_well: [
      'Good first session. He was cautious but engaged. Energy stable throughout.',
      'He came in a bit tired. Kept the intensity moderate. Energy stable throughout.',
      "He walked in today and said his bag feels lighter — his words, not mine.",
      "Solid session. He's getting more comfortable with the machines.",
      "Leg press at 60lbs. He didn't flinch. Good sign.",
      'He mentioned his doctor is happy with his blood sugar numbers.',
      'He was more talkative than usual — usually a sign he\'s feeling good.',
      'Bumped leg press to 65lbs. He handled it better than expected.',
      'He mentioned his doctor reduced his blood pressure medication at his last checkup.',
      'Energy was great today. No complaints about the lower back.',
      'He asked about adding a second session per week. Good sign.',
      'Best session so far. Leg press at 75lbs. He was surprised at himself.',
    ][i],
    pain_notes: i === 4
      ? 'Energy was low in the last 10 minutes — kept an eye on him, he was fine. Had a snack after.'
      : null,
  })))
  console.log('✓ Session logs (12 per client)')

  // 8. Session exercise logs — weight progression for strength trends display
  // Leg Press progression for Linda: 45lbs → 60lbs over 12 sessions
  const lindaWeights = ['45lbs', '45lbs', '50lbs', '50lbs', '50lbs', '50lbs', '55lbs', '55lbs', '55lbs', '60lbs', '60lbs', '60lbs']
  await upsert('session_exercise_logs', lindaDates.map((date, i) => ({
    id: L_EL[i],
    session_log_id: L_SESS[i],
    workout_exercise_id: i % 2 === 0 ? L_WA_E1 : L_WB_E1,
    actual_sets: 3,
    actual_reps: 12,
    actual_weight: lindaWeights[i],
    synced_at: `${date}T10:45:00.000Z`,
    created_at: `${date}T10:15:00.000Z`,
  })))

  // Susan: Seated Row (WA sessions) 45→65lbs + Leg Press (WB sessions) 50→60lbs
  // Even indices = WA (Seated Row), odd indices = WB (Leg Press)
  const susanWeights = [
    '45lbs', '50lbs', '50lbs', '50lbs', '50lbs', '55lbs',
    '55lbs', '55lbs', '60lbs', '60lbs', '65lbs', '60lbs',
  ]
  await upsert('session_exercise_logs', susanDates.map((date, i) => ({
    id: S_EL[i],
    session_log_id: S_SESS[i],
    workout_exercise_id: i % 2 === 0 ? S_WA_E1 : S_WB_E1,
    actual_sets: 3,
    actual_reps: 12,
    actual_weight: susanWeights[i],
    synced_at: `${date}T09:45:00.000Z`,
    created_at: `${date}T09:15:00.000Z`,
  })))

  // Bob: Leg Press 55lbs → 75lbs over 12 sessions
  const bobWeights = ['55lbs', '55lbs', '60lbs', '60lbs', '60lbs', '65lbs', '65lbs', '65lbs', '70lbs', '70lbs', '75lbs', '75lbs']
  await upsert('session_exercise_logs', bobDates.map((date, i) => ({
    id: B_EL[i],
    session_log_id: B_SESS[i],
    workout_exercise_id: i % 2 === 0 ? B_WA_E1 : B_WB_E1,
    actual_sets: 3,
    actual_reps: 10,
    actual_weight: bobWeights[i],
    synced_at: `${date}T10:45:00.000Z`,
    created_at: `${date}T10:15:00.000Z`,
  })))
  console.log('✓ Session exercise logs (36 rows — weight progressions)')

  console.log('\n✓ Demo seed complete!')
  console.log('──────────────────────────────')
  console.log('Login:    demo@cototrainer.com')
  console.log('Password: Demo2026!')
  console.log('──────────────────────────────')
}

seed().catch(err => {
  console.error('\nSeed failed:', err instanceof Error ? err.message : String(err))
  process.exit(1)
})
