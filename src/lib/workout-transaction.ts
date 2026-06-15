import { createClient } from '@/lib/supabase/server'
import type { Database } from '@/types/database.types'

type WorkoutInsert = Database['public']['Tables']['workouts']['Insert']
type ExerciseInsert = Omit<Database['public']['Tables']['workout_exercises']['Insert'], 'workout_id'>

export async function createWorkoutWithExercises(
  workout: WorkoutInsert,
  exercises: ExerciseInsert[]
): Promise<{ workout: Database['public']['Tables']['workouts']['Row']; exercises: Database['public']['Tables']['workout_exercises']['Row'][] } | { error: string }> {
  const supabase = await createClient()

  const { data: workoutData, error: workoutError } = await supabase
    .from('workouts')
    .insert(workout)
    .select()
    .single()

  if (workoutError || !workoutData) {
    return { error: 'Failed to create workout' }
  }

  const exercisesWithWorkoutId = exercises.map((ex, index) => ({
    ...ex,
    workout_id: workoutData.id,
    order_index: index,
  }))

  const { data: exercisesData, error: exercisesError } = await supabase
    .from('workout_exercises')
    .insert(exercisesWithWorkoutId)
    .select()

  if (exercisesError) {
    // Compensating delete — no orphaned workout without exercises
    await supabase.from('workouts').delete().eq('id', workoutData.id)
    return { error: 'Failed to save exercises' }
  }

  return { workout: workoutData, exercises: exercisesData ?? [] }
}
