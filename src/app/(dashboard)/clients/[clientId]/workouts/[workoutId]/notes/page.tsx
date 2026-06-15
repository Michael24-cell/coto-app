import { createClient } from '@/lib/supabase/server'
import { notFound, redirect } from 'next/navigation'
import { format, parseISO } from 'date-fns'
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'
import { SessionNotesForm } from './SessionNotesForm'
import type { Database } from '@/types/database.types'
import type { ExerciseLogDisplay } from './SessionNotesForm'

type SessionLogRow = Database['public']['Tables']['session_logs']['Row']

type ExerciseLogWithJoin = Pick<
  Database['public']['Tables']['session_exercise_logs']['Row'],
  'actual_sets' | 'actual_reps' | 'actual_weight'
> & {
  workout_exercises: { name: string | null; exercises: { name: string } | null } | null
}

interface Props {
  params: Promise<{ clientId: string; workoutId: string }>
  searchParams: Promise<{ session?: string; completed?: string; returnTo?: string }>
}

export default async function SessionNotesPage({ params, searchParams }: Props) {
  const { clientId, workoutId } = await params
  const { session: sessionId, completed: completedParam, returnTo } = await searchParams

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const [{ data: client }, { data: workout }] = await Promise.all([
    supabase
      .from('clients')
      .select('name')
      .eq('id', clientId)
      .eq('trainer_id', user.id)
      .is('deleted_at', null)
      .maybeSingle(),

    supabase
      .from('workouts')
      .select('date')
      .eq('id', workoutId)
      .eq('trainer_id', user.id)
      .eq('client_id', clientId)
      .is('deleted_at', null)
      .maybeSingle(),
  ])

  if (!client || !workout) notFound()

  // Session log may not exist until Step 9 builds POST /api/v1/sessions
  let sessionLog: SessionLogRow | null = null
  let exerciseLogs: ExerciseLogDisplay[] = []

  if (sessionId) {
    const { data } = await supabase
      .from('session_logs')
      .select('*')
      .eq('id', sessionId)
      .eq('trainer_id', user.id)
      .maybeSingle()

    sessionLog = data

    if (sessionLog) {
      const { data: rawLogs } = (await supabase
        .from('session_exercise_logs')
        .select('actual_sets, actual_reps, actual_weight, workout_exercises(name, exercises!workout_exercises_exercise_id_fkey(name))')
        .eq('session_log_id', sessionLog.id)
        .not('actual_weight', 'is', null)) as unknown as { data: ExerciseLogWithJoin[] | null }

      exerciseLogs = (rawLogs ?? []).map(log => ({
        actual_sets: log.actual_sets,
        actual_reps: log.actual_reps,
        actual_weight: log.actual_weight,
        exerciseName:
          log.workout_exercises?.name ??
          log.workout_exercises?.exercises?.name ??
          'Exercise',
      }))
    }
  }

  const displayDate = format(parseISO(workout.date + 'T12:00:00'), 'EEEE, MMMM d')
  const hasExistingNotes = !!(
    sessionLog?.went_well ||
    sessionLog?.avoid_next ||
    sessionLog?.pain_notes ||
    sessionLog?.mobility_observations ||
    sessionLog?.next_focus
  )
  const initialCompleted = sessionLog?.completed ?? completedParam ?? 'full'

  return (
    <ErrorBoundary section="session-notes">
      <div className="max-w-content mx-auto px-4 py-8">
        <div className="mb-8 space-y-1">
          <h1 className="heading-page">{client.name}</h1>
          <p className="font-sans text-sm text-text-secondary">
            {hasExistingNotes ? 'Edit session notes' : 'Add session notes'} &middot; {displayDate}
          </p>
        </div>

        <SessionNotesForm
          sessionId={sessionId}
          clientId={clientId}
          workoutId={workoutId}
          sessionLog={sessionLog}
          initialCompleted={initialCompleted}
          exerciseLogs={exerciseLogs}
          returnTo={returnTo}
        />
      </div>
    </ErrorBoundary>
  )
}
