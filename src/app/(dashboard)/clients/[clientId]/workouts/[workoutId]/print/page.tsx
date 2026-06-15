import { createClient } from '@/lib/supabase/server'
import { notFound, redirect } from 'next/navigation'
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'
import type { Database } from '@/types/database.types'
import PrintWorkoutSheet from './PrintWorkoutSheet'

type WorkoutRow = Database['public']['Tables']['workouts']['Row']
type WorkoutExerciseRow = Database['public']['Tables']['workout_exercises']['Row']
type WorkoutExerciseWithExercise = WorkoutExerciseRow & {
  exercises: { name: string; category: string } | null
}

interface Props {
  params: Promise<{ clientId: string; workoutId: string }>
}

export default async function PrintPage({ params }: Props) {
  const { clientId, workoutId } = await params

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // Scope to trainer_id + client_id to prevent IDOR — same pattern as workout view
  const { data: workout } = (await supabase
    .from('workouts')
    .select('*')
    .eq('id', workoutId)
    .eq('trainer_id', user.id)
    .eq('client_id', clientId)
    .is('deleted_at', null)
    .maybeSingle()) as unknown as { data: WorkoutRow | null }

  if (!workout) notFound()

  const [{ data: exercises, error: exercisesError }, { data: client }, { data: trainer }] = await Promise.all([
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
      .from('trainers')
      .select('name, business_name')
      .eq('id', user.id)
      .maybeSingle(),
  ])

  if (exercisesError) {
    console.error('Failed to load workout exercises for print', exercisesError)
  }

  return (
    <ErrorBoundary section="print-workout">
      <PrintWorkoutSheet
        trainerName={trainer?.name ?? ''}
        trainerBusinessName={trainer?.business_name ?? null}
        clientName={client?.name ?? 'Client'}
        workoutDate={workout.date}
        sessionFocus={workout.session_focus ?? null}
        exercises={exercises ?? []}
        trainerNotes={workout.trainer_notes ?? null}
      />
    </ErrorBoundary>
  )
}
