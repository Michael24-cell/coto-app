import { createClient } from '@/lib/supabase/server'
import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import { format, parseISO } from 'date-fns'
import { Pencil, Dumbbell, AlertTriangle, Phone, ClipboardList, Calendar } from 'lucide-react'
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'
import { CompletenessBanner } from '@/components/clients/CompletenessBanner'
import { ReassessmentPrompt } from '@/components/clients/ReassessmentPrompt'
import type { ClientRow } from '@/types/app.types'
import type { Database } from '@/types/database.types'
import { cn } from '@/lib/utils'

type AssessmentRow = Database['public']['Tables']['assessments']['Row']

type AssessmentForProgress = Pick<
  Database['public']['Tables']['assessments']['Row'],
  'sit_to_stand_reps' | 'balance_left_sec' | 'balance_right_sec' | 'pain_level' | 'date'
>

type SessionLogSummary = Pick<
  Database['public']['Tables']['session_logs']['Row'],
  'id' | 'logged_at' | 'completed'
>

type ExerciseLogForProgress = {
  actual_weight: string | null
  created_at: string
  workout_exercises: {
    name: string | null
    exercises: { name: string } | null
  } | null
}

type SessionWithWorkout = Pick<
  Database['public']['Tables']['session_logs']['Row'],
  'id' | 'completed' | 'logged_at' | 'went_well' | 'pain_notes' | 'workout_id'
> & {
  workouts: { date: string; session_focus: string | null } | null
}

type WorkoutSummary = Pick<
  Database['public']['Tables']['workouts']['Row'],
  'id' | 'date' | 'session_focus'
>

function sessionCompletionLabel(completed: string | null): string {
  if (completed === 'full') return 'Session complete'
  if (completed === 'partial') return 'Partial session'
  if (completed === 'skipped') return 'Session skipped'
  return 'Session logged'
}

function sessionBadgeClass(completed: string | null): string {
  if (completed === 'full')
    return 'bg-accent-complete-bg text-accent-complete border border-accent-complete-subtle'
  if (completed === 'partial')
    return 'bg-status-warning-bg text-status-warning border border-status-warning'
  return 'bg-bg-secondary text-text-secondary border border-border-subtle'
}

// Returns the Monday of the ISO week containing `date`, as YYYY-MM-DD
function isoWeekStart(date: Date): string {
  const d = new Date(date)
  const day = d.getDay()
  d.setDate(d.getDate() - day + (day === 0 ? -6 : 1))
  return d.toISOString().split('T')[0]
}

const statusStyles: Record<string, string> = {
  active: 'text-accent-complete bg-accent-complete-bg border border-accent-complete-subtle',
  inactive: 'text-text-secondary bg-bg-tertiary border border-border-subtle',
  archived: 'text-text-tertiary bg-bg-tertiary border border-border-subtle opacity-70',
}

const statusLabels: Record<string, string> = {
  active: 'Active',
  inactive: 'Inactive',
  archived: 'Archived',
}

interface Props {
  params: Promise<{ clientId: string }>
}

export default async function ClientProfilePage({ params }: Props) {
  const { clientId } = await params

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  // Cast required: database.types.ts is a stub until real Supabase types are generated.
  const { data: client } = (await supabase
    .from('clients')
    .select('*')
    .eq('id', clientId)
    .eq('trainer_id', user.id)
    .is('deleted_at', null)
    .single()) as unknown as { data: ClientRow | null }

  if (!client) notFound()

  // No JSONB columns on assessments — use generated type directly, no cast needed.
  const { data: latestAssessment } = await supabase
    .from('assessments')
    .select('*')
    .eq('client_id', clientId)
    .eq('trainer_id', user.id)
    .order('date', { ascending: false })
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle() as { data: AssessmentRow | null }

  // Progress data — all assessments (oldest first for delta) + all session logs + saved workouts
  const [{ data: allAssessments }, { data: clientSessions }, { data: recentSessionsData }, { data: savedWorkoutsData }] =
    await Promise.all([
      supabase
        .from('assessments')
        .select('sit_to_stand_reps, balance_left_sec, balance_right_sec, pain_level, date')
        .eq('client_id', clientId)
        .eq('trainer_id', user.id)
        .order('date', { ascending: true }) as unknown as Promise<{
          data: AssessmentForProgress[] | null
        }>,

      supabase
        .from('session_logs')
        .select('id, logged_at, completed')
        .eq('client_id', clientId)
        .eq('trainer_id', user.id) as unknown as Promise<{ data: SessionLogSummary[] | null }>,

      // Fetch one extra to detect if "View all sessions" link is needed
      supabase
        .from('session_logs')
        .select('id, completed, logged_at, went_well, pain_notes, workout_id, workouts(date, session_focus)')
        .eq('client_id', clientId)
        .eq('trainer_id', user.id)
        .order('logged_at', { ascending: false })
        .limit(6) as unknown as Promise<{ data: SessionWithWorkout[] | null }>,

      supabase
        .from('workouts')
        .select('id, date, session_focus')
        .eq('client_id', clientId)
        .eq('trainer_id', user.id)
        .is('deleted_at', null)
        .order('date', { ascending: false })
        .limit(5) as unknown as Promise<{ data: WorkoutSummary[] | null }>,
    ])

  const sessionLogIds = clientSessions?.map(s => s.id) ?? []
  let exerciseLogsForProgress: ExerciseLogForProgress[] = []
  if (sessionLogIds.length > 0) {
    const { data: logsData } = (await supabase
      .from('session_exercise_logs')
      .select('actual_weight, created_at, workout_exercises(name, exercises!workout_exercises_exercise_id_fkey(name))')
      .in('session_log_id', sessionLogIds)
      .not('actual_weight', 'is', null)
      .order('created_at', { ascending: true })) as unknown as {
      data: ExerciseLogForProgress[] | null
    }
    exerciseLogsForProgress = logsData ?? []
  }

  // Assessment delta — requires at least 2 assessments
  const hasAssessmentDelta = (allAssessments?.length ?? 0) >= 2
  const progressInitial = hasAssessmentDelta ? allAssessments![0] : null
  const progressLatest = hasAssessmentDelta
    ? allAssessments![allAssessments!.length - 1]
    : null

  // Strength trends — group by exercise name, take top 3 by log count
  const exerciseWeightMap = new Map<string, string[]>()
  for (const log of exerciseLogsForProgress) {
    if (!log.actual_weight) continue
    const name =
      log.workout_exercises?.exercises?.name ?? log.workout_exercises?.name ?? null
    if (!name) continue
    const arr = exerciseWeightMap.get(name) ?? []
    arr.push(log.actual_weight)
    exerciseWeightMap.set(name, arr)
  }
  const strengthTrends = Array.from(exerciseWeightMap.entries())
    .sort((a, b) => b[1].length - a[1].length)
    .slice(0, 3)
    .map(([name, weights]) => ({
      name,
      firstWeight: weights[0],
      lastWeight: weights[weights.length - 1],
      sessions: weights.length,
    }))
  const hasStrengthData = sessionLogIds.length >= 4 && strengthTrends.length > 0

  // Attendance — full sessions, last 30 days count + consecutive-week streak
  const fullSessions = clientSessions?.filter(s => s.completed === 'full') ?? []
  const thirtyDaysAgo = new Date()
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
  const sessionsThisMonth = fullSessions.filter(
    s => new Date(s.logged_at) >= thirtyDaysAgo
  ).length
  const sessionWeekKeys = new Set(
    fullSessions.map(s => isoWeekStart(new Date(s.logged_at)))
  )
  let streak = 0
  const streakCursor = new Date()
  while (sessionWeekKeys.has(isoWeekStart(streakCursor))) {
    streak++
    streakCursor.setDate(streakCursor.getDate() - 7)
  }

  const hasAnyProgressData =
    hasAssessmentDelta || hasStrengthData || sessionLogIds.length > 0

  const savedWorkouts = savedWorkoutsData ?? []

  // Recent sessions display (profile page — max 5, one extra fetched to detect overflow)
  const allRecentSessions = recentSessionsData ?? []
  const hasMoreSessions = allRecentSessions.length > 5
  const displayedSessions = allRecentSessions.slice(0, 5)

  // Reassessment prompt — show after 28 days (4 weeks) since last assessment
  const daysSinceAssessment = latestAssessment
    ? Math.floor(
        (new Date().getTime() - new Date(latestAssessment.date + 'T12:00:00').getTime()) / 86400000
      )
    : 0
  const showReassessmentPrompt = latestAssessment !== null && daysSinceAssessment >= 28

  const hasMedical =
    (client.medical_flags?.length ?? 0) > 0 || Boolean(client.medications)
  const hasEmergency = Boolean(client.emergency_contact_name)

  const goals = client.goals ?? []
  const limitations = client.limitations ?? []
  const medicalFlags = client.medical_flags ?? []

  const hasPreferences =
    (client.equipment_preferences?.length ?? 0) > 0 ||
    (client.liked_exercises?.length ?? 0) > 0 ||
    (client.disliked_exercises?.length ?? 0) > 0

  const metaParts = [client.age_range, client.training_frequency].filter(Boolean)

  return (
    <ErrorBoundary section="client-profile">
      <div className="space-y-8">
        {/* Completeness banner — client component, dismisses via localStorage */}
        {(client.profile_completeness === 'minimal' ||
          client.profile_completeness === 'standard') && (
          <CompletenessBanner clientId={client.id} />
        )}

        {/* Page header */}
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="heading-page">{client.name}</h1>
            {metaParts.length > 0 && (
              <p className="overline mt-2">{metaParts.join(' · ')}</p>
            )}
            <span
              className={cn(
                'inline-block mt-2 font-sans text-xs font-medium px-3 py-1 rounded-full',
                statusStyles[client.status] ?? statusStyles.active
              )}
            >
              {statusLabels[client.status] ?? 'Active'}
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              href={`/clients/${client.id}/workouts/new`}
              className="btn-primary inline-flex items-center gap-2"
            >
              <Dumbbell size={16} aria-hidden="true" />
              New workout
            </Link>
            <Link
              href={`/clients/${client.id}/edit`}
              className="btn-secondary inline-flex items-center gap-2"
            >
              <Pencil size={16} aria-hidden="true" />
              Edit
            </Link>
          </div>
        </div>

        {/* Medical flags panel — never hidden, never collapsed */}
        {hasMedical && (
          <div className="rounded-lg border-l-4 border-status-warning bg-status-warning-bg p-5">
            <div className="flex items-center gap-2 mb-3">
              <AlertTriangle
                size={16}
                className="text-status-warning shrink-0"
                aria-hidden="true"
              />
              <span className="overline text-status-warning">Medical flags</span>
            </div>
            {medicalFlags.length > 0 && (
              <ul className="space-y-2 mb-3">
                {medicalFlags.map((flag, i) => (
                  <li key={i} className="font-sans text-sm text-text-primary">
                    <span className="font-medium">{flag.condition}</span>
                    {flag.note && (
                      <span className="text-text-secondary"> — {flag.note}</span>
                    )}
                  </li>
                ))}
              </ul>
            )}
            {client.medications && (
              <div className="pt-3 mt-1 border-t border-status-warning/20">
                <p className="overline text-status-warning mb-1">Medications</p>
                <p className="font-sans text-sm text-text-primary">{client.medications}</p>
              </div>
            )}
          </div>
        )}

        {/* Emergency contact panel — never hidden, never collapsed */}
        {hasEmergency && (
          <div className="rounded-lg border-l-4 border-status-error bg-status-error-bg px-5 py-4 flex items-center gap-3">
            <Phone size={16} className="text-status-error shrink-0" aria-hidden="true" />
            <p className="font-sans text-sm">
              <span className="font-semibold text-status-error">Emergency contact: </span>
              <span className="text-text-primary">{client.emergency_contact_name}</span>
              {client.emergency_contact_phone && (
                <>
                  <span className="text-text-secondary"> — </span>
                  <a
                    href={`tel:${client.emergency_contact_phone}`}
                    className="text-status-error font-medium underline underline-offset-2"
                  >
                    {client.emergency_contact_phone}
                  </a>
                </>
              )}
            </p>
          </div>
        )}

        {/* Goals */}
        <section>
          <h2 className="font-sans text-lg font-semibold text-text-primary mb-4">Goals</h2>
          {goals.length === 0 ? (
            <div className="card flex flex-col items-center text-center gap-3 py-6">
              <p className="body-sm">No goals added yet — capture what this client is working toward.</p>
              <Link href={`/clients/${client.id}/edit`} className="btn-ghost text-sm">
                Edit profile to add goals →
              </Link>
            </div>
          ) : (
            <div className="card">
              <ul className="space-y-3">
                {goals.map((goal, i) => (
                  <li key={i} className="flex items-center gap-3">
                    {goal.primary && (
                      <span className="w-1.5 h-1.5 rounded-full bg-accent-complete shrink-0" aria-hidden="true" />
                    )}
                    <span className="body-base flex-1">{goal.text}</span>
                    {goal.primary && (
                      <span className="font-sans text-xs font-medium text-accent-complete bg-accent-complete-bg border border-accent-complete-subtle px-2 py-0.5 rounded-full shrink-0">
                        Primary
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        {/* Training preferences */}
        <section>
          <h2 className="font-sans text-lg font-semibold text-text-primary mb-4">Training Preferences</h2>
          {!hasPreferences ? (
            <div className="card flex flex-col items-center text-center gap-3 py-6">
              <p className="body-sm">No preferences recorded yet.</p>
              <Link href={`/clients/${client.id}/edit`} className="btn-ghost text-sm">
                Edit profile to add preferences →
              </Link>
            </div>
          ) : (
            <div className="card space-y-5">
              {(client.equipment_preferences?.length ?? 0) > 0 && (
                <div>
                  <p className="label mb-2">Equipment</p>
                  <div className="flex flex-wrap gap-2">
                    {client.equipment_preferences.map((eq) => (
                      <span
                        key={eq}
                        className="font-sans text-sm text-text-secondary bg-bg-secondary border border-border-subtle px-3 py-1 rounded-full"
                      >
                        {eq}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {(client.liked_exercises?.length ?? 0) > 0 && (
                <div>
                  <p className="label mb-2">Exercises they enjoy</p>
                  <div className="flex flex-wrap gap-2">
                    {client.liked_exercises.map((ex) => (
                      <span
                        key={ex}
                        className="font-sans text-sm text-text-secondary bg-bg-secondary border border-border-subtle px-3 py-1 rounded-full"
                      >
                        {ex}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {(client.disliked_exercises?.length ?? 0) > 0 && (
                <div>
                  <p className="label mb-2">Exercises to avoid</p>
                  <div className="flex flex-wrap gap-2">
                    {client.disliked_exercises.map((ex) => (
                      <span
                        key={ex}
                        className="font-sans text-sm text-status-error bg-status-error-bg border border-border-subtle px-3 py-1 rounded-full"
                      >
                        {ex}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>

        {/* Limitations and injuries */}
        <section>
          <h2 className="font-sans text-lg font-semibold text-text-primary mb-4">Limitations &amp; Injuries</h2>
          {limitations.length === 0 && !client.pain_notes ? (
            <div className="card">
              <p className="body-sm text-center py-2">No limitations recorded.</p>
            </div>
          ) : (
            <div className="card space-y-4">
              {limitations.length > 0 && (
                <ul className="space-y-2">
                  {limitations.map((lim, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-border-strong mt-2 shrink-0" aria-hidden="true" />
                      <p className="body-base">{lim.text}</p>
                    </li>
                  ))}
                </ul>
              )}
              {client.pain_notes && (
                <div className={limitations.length > 0 ? 'pt-3 border-t border-border-subtle' : ''}>
                  <p className="label mb-1">Pain notes</p>
                  <p className="body-base text-text-secondary">{client.pain_notes}</p>
                </div>
              )}
            </div>
          )}
        </section>

        {/* Assessment summary */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-sans text-lg font-semibold text-text-primary">Assessment</h2>
            {latestAssessment && (
              <Link
                href={`/clients/${client.id}/assessment`}
                className="btn-ghost text-sm"
              >
                Update →
              </Link>
            )}
          </div>
          {latestAssessment ? (
            <div className="card space-y-5">
              <div className="flex items-center gap-2">
                <ClipboardList
                  size={15}
                  className="text-text-tertiary shrink-0"
                  aria-hidden="true"
                />
                <p className="font-sans text-sm text-text-secondary">
                  Last recorded <span className="font-medium text-text-primary">{latestAssessment.date}</span>
                </p>
              </div>
              <dl className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-4">
                {latestAssessment.sit_to_stand_reps !== null && (
                  <div>
                    <dt className="font-sans text-xs text-text-tertiary mb-0.5">Sit-to-stand</dt>
                    <dd className="font-sans text-base font-semibold text-text-primary">
                      {latestAssessment.sit_to_stand_reps} <span className="text-sm font-normal text-text-secondary">reps</span>
                    </dd>
                  </div>
                )}
                {(latestAssessment.balance_left_sec !== null ||
                  latestAssessment.balance_right_sec !== null) && (
                  <div>
                    <dt className="font-sans text-xs text-text-tertiary mb-0.5">Balance (L / R)</dt>
                    <dd className="font-sans text-base font-semibold text-text-primary">
                      {latestAssessment.balance_left_sec ?? '—'}<span className="text-sm font-normal text-text-secondary">s</span>
                      {' / '}
                      {latestAssessment.balance_right_sec ?? '—'}<span className="text-sm font-normal text-text-secondary">s</span>
                    </dd>
                  </div>
                )}
                {latestAssessment.pain_level !== null && (
                  <div>
                    <dt className="font-sans text-xs text-text-tertiary mb-0.5">Pain level</dt>
                    <dd className="font-sans text-base font-semibold text-text-primary">
                      {latestAssessment.pain_level}<span className="text-sm font-normal text-text-secondary">/10</span>
                    </dd>
                  </div>
                )}
                {latestAssessment.grip_strength && (
                  <div>
                    <dt className="font-sans text-xs text-text-tertiary mb-0.5">Grip strength</dt>
                    <dd className="font-sans text-base font-semibold text-text-primary">
                      {latestAssessment.grip_strength}
                    </dd>
                  </div>
                )}
              </dl>
              {latestAssessment.rom_notes && (
                <div className="pt-4 border-t border-border-subtle">
                  <p className="font-sans text-xs text-text-tertiary mb-1">ROM notes</p>
                  <p className="font-sans text-sm text-text-secondary">{latestAssessment.rom_notes}</p>
                </div>
              )}
            </div>
          ) : (
            <div className="card flex flex-col items-center text-center gap-3 py-6">
              <ClipboardList
                size={24}
                className="text-text-tertiary"
                aria-hidden="true"
              />
              <p className="body-sm">No assessment on file yet.</p>
              <Link
                href={`/clients/${client.id}/assessment`}
                className="btn-primary"
              >
                Record baseline
              </Link>
            </div>
          )}
        </section>

        {/* Reassessment prompt — client component, dismissible, reappears after 14 days */}
        {showReassessmentPrompt && latestAssessment && (
          <ReassessmentPrompt
            clientId={client.id}
            assessmentId={latestAssessment.id}
            clientName={client.name}
            daysSince={daysSinceAssessment}
          />
        )}

        {/* Progress */}
        <section>
          <h2 className="font-sans text-lg font-semibold text-text-primary mb-4">Progress</h2>
          {!hasAnyProgressData ? (
            <div className="card text-center py-6">
              <p className="body-sm">
                Progress data appears here after a few sessions. Keep logging to see trends.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {/* Attendance — always visible if any sessions exist */}
              {sessionLogIds.length > 0 && (
                <div className="card flex items-center gap-6">
                  <div>
                    <p className="font-sans text-xs text-text-tertiary mb-0.5">This month</p>
                    <p className="font-sans text-2xl font-semibold text-text-primary tabular-nums">
                      {sessionsThisMonth}
                      <span className="text-sm font-normal text-text-secondary ml-1">
                        {sessionsThisMonth === 1 ? 'session' : 'sessions'}
                      </span>
                    </p>
                  </div>
                  {streak > 0 && (
                    <>
                      <div className="w-px h-10 bg-border-subtle shrink-0" aria-hidden="true" />
                      <div>
                        <p className="font-sans text-xs text-text-tertiary mb-0.5">Streak</p>
                        <p className="font-sans text-2xl font-semibold text-accent-complete tabular-nums">
                          {streak}
                          <span className="text-sm font-normal text-text-secondary ml-1">
                            {streak === 1 ? 'week' : 'weeks'}
                          </span>
                        </p>
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* Key metrics — assessment delta */}
              {hasAssessmentDelta && progressInitial && progressLatest && (
                <div className="card">
                  <p className="label mb-4">Key Metrics</p>
                  <dl className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-4">
                    {progressInitial.sit_to_stand_reps !== null &&
                      progressLatest.sit_to_stand_reps !== null && (
                        <div>
                          <dt className="font-sans text-xs text-text-tertiary mb-0.5">Sit-to-stand</dt>
                          <dd className="font-sans text-sm font-medium text-text-primary">
                            {progressInitial.sit_to_stand_reps} → {progressLatest.sit_to_stand_reps}{' '}
                            <span className="font-normal text-text-secondary">reps</span>
                          </dd>
                        </div>
                      )}
                    {progressInitial.balance_left_sec !== null &&
                      progressLatest.balance_left_sec !== null && (
                        <div>
                          <dt className="font-sans text-xs text-text-tertiary mb-0.5">Balance (left)</dt>
                          <dd className="font-sans text-sm font-medium text-text-primary">
                            {progressInitial.balance_left_sec}s → {progressLatest.balance_left_sec}s
                          </dd>
                        </div>
                      )}
                    {progressInitial.balance_right_sec !== null &&
                      progressLatest.balance_right_sec !== null && (
                        <div>
                          <dt className="font-sans text-xs text-text-tertiary mb-0.5">Balance (right)</dt>
                          <dd className="font-sans text-sm font-medium text-text-primary">
                            {progressInitial.balance_right_sec}s → {progressLatest.balance_right_sec}s
                          </dd>
                        </div>
                      )}
                    {progressInitial.pain_level !== null &&
                      progressLatest.pain_level !== null && (
                        <div>
                          <dt className="font-sans text-xs text-text-tertiary mb-0.5">Pain level</dt>
                          <dd className="font-sans text-sm font-medium text-text-primary">
                            {progressInitial.pain_level} → {progressLatest.pain_level}
                          </dd>
                        </div>
                      )}
                  </dl>
                </div>
              )}

              {/* Strength trends */}
              {hasStrengthData && (
                <div className="card">
                  <p className="label mb-3">Strength Trends</p>
                  <ul className="divide-y divide-border-subtle">
                    {strengthTrends.map(trend => (
                      <li key={trend.name} className="py-3 first:pt-0 last:pb-0">
                        <p className="font-sans text-sm font-medium text-text-primary mb-0.5">{trend.name}</p>
                        <p className="font-sans text-sm text-text-secondary">
                          {trend.firstWeight} → {trend.lastWeight}{' '}
                          <span className="text-text-tertiary">over {trend.sessions} {trend.sessions === 1 ? 'session' : 'sessions'}</span>
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </section>

        {/* Workouts */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-sans text-lg font-semibold text-text-primary">Workouts</h2>
            <Link
              href={`/clients/${client.id}/workouts/new`}
              className="btn-ghost text-sm"
            >
              + New workout
            </Link>
          </div>
          {savedWorkouts.length === 0 ? (
            <div className="card flex flex-col items-center text-center gap-3 py-6">
              <Dumbbell size={24} className="text-text-tertiary" aria-hidden="true" />
              <p className="body-sm">No workouts built yet.</p>
              <Link
                href={`/clients/${client.id}/workouts/new`}
                className="btn-primary"
              >
                Build first workout
              </Link>
            </div>
          ) : (
            <div className="card divide-y divide-border-subtle p-0 overflow-hidden">
              {savedWorkouts.map(workout => (
                <div key={workout.id} className="flex items-center justify-between gap-4 px-6 py-4">
                  <div className="min-w-0">
                    <p className="font-sans text-sm font-medium text-text-primary">
                      {format(parseISO(workout.date + 'T12:00:00'), 'MMM d, yyyy')}
                    </p>
                    {workout.session_focus && (
                      <p className="font-sans text-sm text-text-secondary mt-0.5">
                        {workout.session_focus}
                      </p>
                    )}
                  </div>
                  <Link
                    href={`/clients/${client.id}/workouts/${workout.id}`}
                    className="font-sans text-sm font-medium text-text-secondary hover:text-text-primary transition-colors shrink-0 whitespace-nowrap"
                  >
                    View →
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Recent sessions */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-sans text-lg font-semibold text-text-primary">Recent Sessions</h2>
            {hasMoreSessions && (
              <Link
                href={`/clients/${client.id}/sessions`}
                className="btn-ghost text-sm"
              >
                View all →
              </Link>
            )}
          </div>
          {displayedSessions.length === 0 ? (
            <div className="card flex items-center gap-3 py-6 justify-center text-center">
              <Calendar size={24} className="text-text-tertiary shrink-0" aria-hidden="true" />
              <p className="body-sm">No sessions logged yet.</p>
            </div>
          ) : (
            <div className="card divide-y divide-border-subtle p-0 overflow-hidden">
              {displayedSessions.map(session => {
                const sessionDate = format(parseISO(session.logged_at), 'EEEE, MMMM d')
                const quickNote = session.went_well || session.pain_notes || null
                return (
                  <div key={session.id} className="flex items-start justify-between gap-4 px-6 py-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-0.5">
                        <p className="font-sans text-sm font-medium text-text-primary">
                          {sessionDate}
                        </p>
                        <span
                          className={`font-sans text-xs font-medium px-2.5 py-0.5 rounded-full ${sessionBadgeClass(session.completed)}`}
                        >
                          {sessionCompletionLabel(session.completed)}
                        </span>
                      </div>
                      {session.workouts?.session_focus && (
                        <p className="font-sans text-sm text-text-secondary">
                          {session.workouts.session_focus}
                        </p>
                      )}
                      {quickNote && (
                        <p className="font-sans text-sm italic text-text-tertiary mt-1">
                          {quickNote}
                        </p>
                      )}
                    </div>
                    <Link
                      href={`/clients/${client.id}/workouts/${session.workout_id}`}
                      className="font-sans text-sm font-medium text-text-secondary hover:text-text-primary transition-colors shrink-0 whitespace-nowrap"
                    >
                      View →
                    </Link>
                  </div>
                )
              })}
            </div>
          )}
        </section>

        {/* Trainer notes — shown only if set, clearly private */}
        {client.trainer_notes && (
          <section>
            <h2 className="font-sans text-lg font-semibold text-text-primary mb-4">Trainer Notes</h2>
            <div className="card border-l-4 border-border-strong">
              <p className="font-sans text-sm text-text-secondary italic leading-relaxed">
                {client.trainer_notes}
              </p>
              <p className="font-sans text-xs text-text-tertiary mt-3">
                Private — not visible to client
              </p>
            </div>
          </section>
        )}
      </div>
    </ErrorBoundary>
  )
}
