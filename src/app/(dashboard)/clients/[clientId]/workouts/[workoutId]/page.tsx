import { createClient } from '@/lib/supabase/server'
import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import { format, parseISO } from 'date-fns'
import { Printer, Play, Pencil } from 'lucide-react'
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'
import type { Database } from '@/types/database.types'

type WorkoutRow = Database['public']['Tables']['workouts']['Row']
type WorkoutExerciseWithExercise = Database['public']['Tables']['workout_exercises']['Row'] & {
  exercises: { name: string; category: string } | null
}
type LatestSessionRow = Pick<
  Database['public']['Tables']['session_logs']['Row'],
  'id' | 'completed' | 'logged_at'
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

interface Props {
  params: Promise<{ clientId: string; workoutId: string }>
}

export default async function WorkoutViewPage({ params }: Props) {
  const { clientId, workoutId } = await params

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  // Scope to trainer_id + client_id to prevent IDOR across trainer accounts
  const { data: workout } = (await supabase
    .from('workouts')
    .select('*')
    .eq('id', workoutId)
    .eq('trainer_id', user.id)
    .eq('client_id', clientId)
    .is('deleted_at', null)
    .maybeSingle()) as unknown as { data: WorkoutRow | null }

  if (!workout) notFound()

  const [{ data: exercises, error: exercisesError }, { data: client }, { data: latestSession }] = await Promise.all([
    supabase
      .from('workout_exercises')
      .select('*, exercises!workout_exercises_exercise_id_fkey(name, category)')
      .eq('workout_id', workoutId)
      .order('order_index') as unknown as Promise<{ data: WorkoutExerciseWithExercise[] | null; error: unknown }>,

    supabase
      .from('clients')
      .select('name')
      .eq('id', clientId)
      .eq('trainer_id', user.id)
      .is('deleted_at', null)
      .maybeSingle(),

    supabase
      .from('session_logs')
      .select('id, completed, logged_at')
      .eq('workout_id', workoutId)
      .eq('trainer_id', user.id)
      .order('logged_at', { ascending: false })
      .limit(1)
      .maybeSingle() as unknown as Promise<{ data: LatestSessionRow | null }>,
  ])

  if (exercisesError) {
    console.error('Failed to load workout exercises', exercisesError)
  }

  const exerciseList = exercises ?? []

  // Noon prevents timezone offset from shifting the displayed date by one day
  const displayDate = format(parseISO(workout.date + 'T12:00:00'), 'MMMM d, yyyy')

  return (
    <ErrorBoundary section="workout-view">
      <div className="space-y-8">
        {/* Back navigation */}
        <Link
          href={`/clients/${clientId}`}
          className="inline-flex items-center gap-1.5 font-sans text-sm text-text-secondary hover:text-text-primary transition-colors"
        >
          ← {client?.name ?? 'Back to client'}
        </Link>

        {/* Header */}
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="heading-page">{displayDate}</h1>
            <p className="body-sm mt-1">
              {latestSession
                ? `Last session: ${format(parseISO(latestSession.logged_at), 'MMM d')} — run again anytime`
                : 'Plan ready — start when you arrive'}
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0 flex-wrap">
            <Link
              href={`/clients/${clientId}/workouts/${workoutId}/print`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary inline-flex items-center gap-2"
            >
              <Printer size={16} aria-hidden="true" />
              Print / PDF
            </Link>
            <Link
              href={`/clients/${clientId}/workouts/new?edit=${workoutId}`}
              className="btn-secondary inline-flex items-center gap-2"
            >
              <Pencil size={14} aria-hidden="true" />
              Edit plan
            </Link>
            <Link
              href={`/clients/${clientId}/workouts/${workoutId}/session`}
              className="btn-primary inline-flex items-center gap-2"
            >
              <Play size={14} aria-hidden="true" />
              Start session
            </Link>
          </div>
        </div>

        {/* Session status — shown once a session has been logged for this workout */}
        {latestSession && (
          <div className="flex items-center gap-3 flex-wrap">
            <span className={`font-sans text-xs font-medium px-3 py-1 rounded-full ${sessionBadgeClass(latestSession.completed)}`}>
              {sessionCompletionLabel(latestSession.completed)}
            </span>
            <Link
              href={`/clients/${clientId}/workouts/${workoutId}/notes?session=${latestSession.id}&completed=${latestSession.completed ?? 'full'}`}
              className="font-sans text-sm text-text-secondary hover:text-text-primary underline underline-offset-2"
            >
              View/edit notes
            </Link>
          </div>
        )}

        {/* Session metadata */}
        {(workout.session_focus || workout.session_length_min || workout.intensity) && (
          <div className="flex flex-wrap gap-2">
            {workout.session_focus && (
              <span className="font-sans text-sm text-text-secondary bg-bg-secondary border border-border-subtle px-3 py-1.5 rounded-full">
                {workout.session_focus}
              </span>
            )}
            {workout.session_length_min && (
              <span className="font-sans text-sm text-text-secondary bg-bg-secondary border border-border-subtle px-3 py-1.5 rounded-full">
                {workout.session_length_min} min
              </span>
            )}
            {workout.intensity && (
              <span className="font-sans text-sm text-text-secondary bg-bg-secondary border border-border-subtle px-3 py-1.5 rounded-full capitalize">
                {workout.intensity}
              </span>
            )}
          </div>
        )}

        {/* Exercise list */}
        <section>
          <p className="overline mb-4">Exercises</p>
          {exerciseList.length === 0 ? (
            <p className="body-sm text-text-tertiary">No exercises recorded.</p>
          ) : (
            <div className="space-y-3">
              {exerciseList.map(ex => {
                const name = ex.name ?? ex.exercises?.name ?? 'Exercise'
                const setsReps =
                  ex.sets != null ? `${ex.sets} × ${ex.reps ?? '—'}` : null
                const duration =
                  ex.duration_sec != null
                    ? ex.duration_sec >= 60
                      ? `${Math.floor(ex.duration_sec / 60)}:${String(ex.duration_sec % 60).padStart(2, '0')}`
                      : `${ex.duration_sec}s`
                    : null

                return (
                  <div key={ex.id} className="card-secondary">
                    <div className="flex items-start justify-between gap-4">
                      <p className="font-sans text-sm font-medium text-text-primary">{name}</p>
                      <div className="flex items-center gap-3 shrink-0 font-sans text-sm text-text-secondary tabular-nums">
                        {setsReps && <span>{setsReps}</span>}
                        {ex.weight && <span>{ex.weight}</span>}
                        {duration && <span>{duration}</span>}
                      </div>
                    </div>
                    {ex.trainer_cue && (
                      <p className="font-sans text-sm italic text-text-secondary mt-1.5 leading-relaxed">
                        {ex.trainer_cue}
                      </p>
                    )}
                    {ex.modifications && (
                      <p className="font-sans text-xs text-text-tertiary mt-1">
                        Mod: {ex.modifications}
                      </p>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </section>

        {/* Trainer notes */}
        {workout.trainer_notes && (
          <section>
            <p className="overline mb-3">Trainer Notes</p>
            <div className="card-secondary border-l-4 border-border-medium">
              <p className="font-sans text-sm italic text-text-secondary leading-relaxed">
                {workout.trainer_notes}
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
