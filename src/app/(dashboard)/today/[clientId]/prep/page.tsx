import { createClient } from '@/lib/supabase/server'
import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import { formatDistanceToNow, parseISO } from 'date-fns'
import { AlertTriangle, Phone, Printer, Play, Dumbbell, ChevronDown } from 'lucide-react'
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'
import type { ClientRow } from '@/types/app.types'

type PrepWorkoutExercise = {
  id: string
  name: string | null
  exercises: { name: string; category: string } | null
}

type PrepWorkout = {
  id: string
  date: string
  session_focus: string | null
  session_length_min: number | null
  intensity: string | null
  workout_exercises: PrepWorkoutExercise[]
}

type PrepLastSession = {
  id: string
  logged_at: string
  completed: string | null
  went_well: string | null
  pain_notes: string | null
  avoid_next: string | null
  next_focus: string | null
  workout_id: string
  workouts: { date: string; session_focus: string | null } | null
}

type PrepLastNotes = {
  next_focus: string | null
  went_well: string | null
  avoid_next: string | null
}

interface Props {
  params: Promise<{ clientId: string }>
}

export default async function SessionPrepPage({ params }: Props) {
  const { clientId } = await params

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const today = new Date().toISOString().split('T')[0]

  const [clientResult, workoutResult, lastSessionResult, lastNotesResult] = await Promise.all([
    // Client — full row; trainer_id check is the ownership gate
    supabase
      .from('clients')
      .select('*')
      .eq('id', clientId)
      .eq('trainer_id', user.id)
      .is('deleted_at', null)
      .maybeSingle(),

    // Today's workout + exercises (compact preview + action links)
    // order + limit before maybeSingle so duplicate workout rows for today
    // don't cause maybeSingle to return null (it errors on multiple rows).
    supabase
      .from('workouts')
      .select(
        'id, date, session_focus, session_length_min, intensity, workout_exercises(id, name, exercises!workout_exercises_exercise_id_fkey(name, category))'
      )
      .eq('client_id', clientId)
      .eq('trainer_id', user.id)
      .eq('date', today)
      .is('deleted_at', null)
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle(),

    // Most recent session log joined to its workout for focus label
    supabase
      .from('session_logs')
      .select(
        'id, logged_at, completed, went_well, pain_notes, avoid_next, next_focus, workout_id, workouts(date, session_focus)'
      )
      .eq('client_id', clientId)
      .eq('trainer_id', user.id)
      .order('logged_at', { ascending: false })
      .limit(1)
      .maybeSingle(),

    // Most recent session that has a next_focus value (may be older than the last session)
    supabase
      .from('session_logs')
      .select('next_focus, went_well, avoid_next')
      .eq('client_id', clientId)
      .eq('trainer_id', user.id)
      .not('next_focus', 'is', null)
      .order('logged_at', { ascending: false })
      .limit(1)
      .maybeSingle(),
  ])

  // Client ownership enforced above — null means not found or wrong trainer
  const client = clientResult.data as unknown as ClientRow | null
  if (!client) notFound()

  const todayWorkout = workoutResult.data as unknown as PrepWorkout | null
  const lastSession = lastSessionResult.data as unknown as PrepLastSession | null
  const lastNotes = lastNotesResult.data as unknown as PrepLastNotes | null

  const hasMedicalFlags = client.medical_flags.length > 0
  const hasEmergencyContact = !!client.emergency_contact_name
  const hasClientContext =
    client.goals.length > 0 ||
    client.limitations.length > 0 ||
    client.equipment_preferences.length > 0 ||
    !!client.trainer_notes

  // Count exercises by category for compact workout preview
  const exerciseCounts: Record<string, number> = {}
  if (todayWorkout) {
    for (const ex of todayWorkout.workout_exercises) {
      const cat = ex.exercises?.category ?? 'Other'
      exerciseCounts[cat] = (exerciseCounts[cat] ?? 0) + 1
    }
  }

  return (
    <ErrorBoundary section="session-prep">
      <div className="max-w-2xl">
        {/* Page header */}
        <div className="mb-6">
          <Link
            href="/today"
            className="inline-flex items-center gap-1.5 font-sans text-sm text-text-secondary hover:text-text-primary transition-colors mb-4"
          >
            ← Back to Today
          </Link>
          <div className="flex items-start justify-between gap-4 mt-1">
            <div>
              <h1 className="heading-page">{client.name}</h1>
              <p className="body-sm mt-0.5">Pre-session review</p>
            </div>
            <Link href={`/clients/${clientId}`} className="btn-ghost text-sm shrink-0 mt-1">
              View full profile →
            </Link>
          </div>
        </div>

        <div className="space-y-5">
          {/* Section 1 — Safety flags (only rendered when data exists) */}
          {(hasMedicalFlags || hasEmergencyContact) && (
            <section aria-label="Safety information">
              {hasMedicalFlags && (
                <div className="border-l-4 border-status-warning bg-status-warning-bg rounded-r-lg p-4 mb-3">
                  <div className="flex items-center gap-2 mb-3">
                    <AlertTriangle
                      size={15}
                      className="text-status-warning shrink-0"
                      aria-hidden="true"
                    />
                    <span className="font-sans text-xs font-semibold text-status-warning tracking-widest uppercase">
                      Medical flags
                    </span>
                  </div>
                  <ul className="space-y-2">
                    {client.medical_flags.map((flag, i) => (
                      <li key={i} className="font-sans text-sm text-text-primary">
                        <span className="font-semibold">{flag.condition}</span>
                        {flag.note && (
                          <span className="text-text-secondary font-normal"> — {flag.note}</span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {hasEmergencyContact && (
                <div className="border-l-4 border-status-error bg-status-error-bg rounded-r-lg p-4">
                  <div className="flex items-center gap-2 mb-1.5">
                    <Phone size={13} className="text-status-error shrink-0" aria-hidden="true" />
                    <span className="font-sans text-xs font-semibold text-status-error tracking-widest uppercase">
                      Emergency contact
                    </span>
                  </div>
                  <p className="font-sans text-sm text-text-primary">
                    <span className="font-semibold">{client.emergency_contact_name}</span>
                    {client.emergency_contact_phone && (
                      <>
                        {' — '}
                        <a
                          href={`tel:${client.emergency_contact_phone}`}
                          className="text-status-error underline"
                        >
                          {client.emergency_contact_phone}
                        </a>
                      </>
                    )}
                  </p>
                </div>
              )}
            </section>
          )}

          {/* Section 2 — Last session summary */}
          <section aria-label="Last session">
            {lastSession ? (
              <div className="card-secondary">
                <div className="flex items-center justify-between mb-3">
                  <span className="overline">Last session</span>
                  <span className="body-sm">
                    {formatDistanceToNow(parseISO(lastSession.logged_at), {
                      addSuffix: true,
                    })}
                  </span>
                </div>

                {lastSession.workouts?.session_focus && (
                  <p className="body-sm mb-3">{lastSession.workouts.session_focus}</p>
                )}

                {lastNotes?.next_focus && (
                  <p className="font-serif text-lg text-text-primary mb-3 leading-snug">
                    &ldquo;{lastNotes.next_focus}&rdquo;
                  </p>
                )}

                <div className="space-y-1.5">
                  {(lastNotes?.went_well ?? lastSession.went_well) && (
                    <p className="body-sm">
                      <span className="font-medium text-text-primary">Went well: </span>
                      {lastNotes?.went_well ?? lastSession.went_well}
                    </p>
                  )}
                  {(lastNotes?.avoid_next ?? lastSession.avoid_next) && (
                    <p className="body-sm">
                      <span className="font-medium text-text-primary">Watch: </span>
                      {lastNotes?.avoid_next ?? lastSession.avoid_next}
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <div className="card-secondary">
                <p className="body-sm">First session with {client.name}.</p>
              </div>
            )}
          </section>

          {/* Section 3 — Today's workout */}
          <section aria-label="Today's workout">
            {todayWorkout ? (
              <div className="card">
                <div className="mb-4">
                  <p className="overline mb-2">Today&apos;s workout</p>
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 body-sm">
                    {todayWorkout.session_focus && (
                      <span className="font-medium text-text-primary">
                        {todayWorkout.session_focus}
                      </span>
                    )}
                    {todayWorkout.session_length_min != null && (
                      <>
                        {todayWorkout.session_focus && (
                          <span className="text-border-medium" aria-hidden="true">
                            ·
                          </span>
                        )}
                        <span>{todayWorkout.session_length_min} min</span>
                      </>
                    )}
                    {todayWorkout.intensity && (
                      <>
                        <span className="text-border-medium" aria-hidden="true">
                          ·
                        </span>
                        <span>{todayWorkout.intensity}</span>
                      </>
                    )}
                  </div>
                </div>

                {/* Compact exercise counts by category */}
                {Object.keys(exerciseCounts).length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-5">
                    {Object.entries(exerciseCounts).map(([cat, count]) => (
                      <span
                        key={cat}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-bg-secondary font-sans text-xs text-text-secondary border border-border-subtle"
                      >
                        <Dumbbell size={11} aria-hidden="true" />
                        {cat} · {count}
                      </span>
                    ))}
                  </div>
                )}

                {/* Action buttons — Start session is the clear primary action */}
                <div className="pt-4 border-t border-border-subtle space-y-3">
                  {todayWorkout.workout_exercises.length > 0 ? (
                    <Link
                      href={`/clients/${clientId}/workouts/${todayWorkout.id}/session`}
                      className="btn-primary flex w-full items-center justify-center gap-2"
                    >
                      <Play size={14} aria-hidden="true" />
                      Start session
                    </Link>
                  ) : (
                    <p className="font-sans text-sm text-status-warning">
                      No exercises yet — edit the plan before starting.
                    </p>
                  )}
                  <div className="flex gap-3">
                    <Link
                      href={`/clients/${clientId}/workouts/${todayWorkout.id}?returnTo=/today/${clientId}/prep`}
                      className="btn-ghost flex-1 text-sm text-center"
                    >
                      {todayWorkout.workout_exercises.length === 0 ? 'Edit plan' : 'View plan'}
                    </Link>
                    <Link
                      href={`/clients/${clientId}/workouts/${todayWorkout.id}/print`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-ghost flex-1 text-sm inline-flex items-center justify-center gap-1.5"
                    >
                      <Printer size={13} aria-hidden="true" />
                      Print
                    </Link>
                  </div>
                </div>
              </div>
            ) : (
              <div className="card-secondary">
                <p className="overline mb-2">No workout planned for today</p>
                <p className="body-sm mb-4">
                  Build a workout for today and it will appear here automatically.
                </p>
                <div className="flex flex-wrap gap-3">
                  <Link
                    href={`/clients/${clientId}/workouts/new`}
                    className="btn-primary"
                  >
                    Build workout
                  </Link>
                  <Link href={`/clients/${clientId}`} className="btn-ghost">
                    View full profile
                  </Link>
                </div>
              </div>
            )}
          </section>

          {/* Section 4 — Client quick context (collapsible, shown only if any data exists) */}
          {hasClientContext && (
            <details className="card">
              <summary className="flex items-center justify-between cursor-pointer list-none [&::-webkit-details-marker]:hidden">
                <span className="overline">Client context</span>
                <ChevronDown
                  size={16}
                  className="text-text-secondary"
                  aria-hidden="true"
                />
              </summary>

              <div className="mt-4 space-y-4">
                {client.goals.length > 0 && (
                  <div>
                    <p className="label mb-1.5">Goals</p>
                    <ul className="space-y-1">
                      {client.goals.map((goal, i) => (
                        <li key={i} className="font-sans text-sm text-text-primary flex items-start gap-2">
                          {goal.primary && (
                            <span
                              className="inline-block w-1.5 h-1.5 rounded-full bg-accent-complete mt-1.5 shrink-0"
                              aria-label="Primary goal"
                            />
                          )}
                          <span>{goal.text}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {client.limitations.length > 0 && (
                  <div>
                    <p className="label mb-1.5">Limitations</p>
                    <ul className="space-y-1">
                      {client.limitations.map((lim, i) => (
                        <li key={i} className="font-sans text-sm text-text-primary">
                          {lim.text}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {client.equipment_preferences.length > 0 && (
                  <div>
                    <p className="label mb-1.5">Equipment preferences</p>
                    <p className="font-sans text-sm text-text-primary">
                      {client.equipment_preferences.join(', ')}
                    </p>
                  </div>
                )}

                {client.trainer_notes && (
                  <div>
                    <p className="label mb-1.5">Private notes</p>
                    <p className="font-sans text-sm text-text-primary">{client.trainer_notes}</p>
                  </div>
                )}
              </div>
            </details>
          )}
        </div>
      </div>
    </ErrorBoundary>
  )
}
