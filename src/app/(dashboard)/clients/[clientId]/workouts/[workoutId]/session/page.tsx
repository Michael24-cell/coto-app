import { createClient } from '@/lib/supabase/server'
import { notFound, redirect } from 'next/navigation'
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'
import SessionShell from './SessionShell'
import type { Database } from '@/types/database.types'
import type { ClientMedicalFlag } from '@/types/app.types'

type WorkoutExerciseRow = Database['public']['Tables']['workout_exercises']['Row'] & {
  exercises: { name: string; category: string; default_cue: string | null } | null
}

interface Props {
  params: Promise<{ clientId: string; workoutId: string }>
}

export default async function SessionPage({ params }: Props) {
  const { clientId, workoutId } = await params

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [{ data: workout }, { data: exercises, error: exercisesError }, { data: client }] = await Promise.all([
    supabase
      .from('workouts')
      .select('id, session_focus')
      .eq('id', workoutId)
      .eq('trainer_id', user.id)
      .eq('client_id', clientId)
      .is('deleted_at', null)
      .maybeSingle(),

    (supabase
      .from('workout_exercises')
      .select('*, exercises!workout_exercises_exercise_id_fkey(name, category, default_cue)')
      .eq('workout_id', workoutId)
      .order('order_index')) as unknown as Promise<{ data: WorkoutExerciseRow[] | null; error: unknown }>,

    (supabase
      .from('clients')
      .select('name, medical_flags, emergency_contact_name, emergency_contact_phone')
      .eq('id', clientId)
      .eq('trainer_id', user.id)
      .is('deleted_at', null)
      .maybeSingle()) as unknown as Promise<{
      data: {
        name: string
        medical_flags: ClientMedicalFlag[] | null
        emergency_contact_name: string | null
        emergency_contact_phone: string | null
      } | null
    }>,
  ])

  if (!workout || !client) notFound()

  if (exercisesError) {
    console.error('Failed to load workout exercises for session', exercisesError)
  }

  const sessionExercises = (exercises ?? []).map(ex => ({
    id: ex.id,
    name: ex.name ?? ex.exercises?.name ?? 'Exercise',
    sets: ex.sets,
    reps: ex.reps,
    weight: ex.weight,
    duration_sec: ex.duration_sec,
    trainer_cue: ex.trainer_cue ?? ex.exercises?.default_cue ?? null,
    exercise_id: ex.exercise_id,
    category: ex.exercises?.category ?? null,
    modifications: ex.modifications,
  }))

  return (
    <ErrorBoundary section="session">
      <SessionShell
        clientId={clientId}
        workoutId={workoutId}
        clientName={client.name}
        sessionFocus={workout.session_focus}
        medicalFlags={client.medical_flags ?? []}
        emergencyContactName={client.emergency_contact_name}
        emergencyContactPhone={client.emergency_contact_phone}
        initialExercises={sessionExercises}
      />
    </ErrorBoundary>
  )
}
