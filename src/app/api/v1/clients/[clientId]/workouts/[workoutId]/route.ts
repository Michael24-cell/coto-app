import { validateTrainer } from '@/lib/supabase/middleware'
import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'
import { UpdateWorkoutSchema } from '@/lib/validation'
import type { Database, Json, TablesUpdate } from '@/types/database.types'

type WorkoutExerciseWithExercise = Database['public']['Tables']['workout_exercises']['Row'] & {
  exercises: { name: string; category: string } | null
}

interface Params {
  params: Promise<{ clientId: string; workoutId: string }>
}

export async function GET(request: NextRequest, { params }: Params) {
  const { trainerId, error } = await validateTrainer(request)
  if (error) return error

  const { clientId, workoutId } = await params

  const supabase = await createClient()

  const { data: workout, error: workoutError } = await supabase
    .from('workouts')
    .select('*')
    .eq('id', workoutId)
    .eq('trainer_id', trainerId)
    .eq('client_id', clientId)
    .is('deleted_at', null)
    .maybeSingle()

  if (workoutError || !workout) {
    return NextResponse.json(
      { error: 'Workout not found', code: 'NOT_FOUND' },
      { status: 404 }
    )
  }

  const { data: exercises, error: exercisesError } = await (supabase
    .from('workout_exercises')
    .select('*, exercises!workout_exercises_exercise_id_fkey(name, category)')
    .eq('workout_id', workoutId)
    .order('order_index') as unknown as Promise<{ data: WorkoutExerciseWithExercise[] | null; error: unknown }>)

  if (exercisesError) {
    return NextResponse.json(
      { error: 'Failed to fetch exercises', code: 'QUERY_ERROR' },
      { status: 500 }
    )
  }

  return NextResponse.json({ data: { workout, exercises: exercises ?? [] } })
}

export async function PATCH(request: NextRequest, { params }: Params) {
  const { trainerId, error } = await validateTrainer(request)
  if (error) return error

  const { clientId, workoutId } = await params

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON', code: 'INVALID_JSON' },
      { status: 400 }
    )
  }

  const parsed = UpdateWorkoutSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', code: 'VALIDATION_ERROR', details: parsed.error.flatten() },
      { status: 400 }
    )
  }

  const supabase = await createClient()

  // Verify ownership before any mutation — trainer_id + client_id prevents IDOR
  const { data: existing, error: ownerError } = await supabase
    .from('workouts')
    .select('id')
    .eq('id', workoutId)
    .eq('trainer_id', trainerId)
    .eq('client_id', clientId)
    .is('deleted_at', null)
    .maybeSingle()

  if (ownerError || !existing) {
    return NextResponse.json(
      { error: 'Workout not found', code: 'NOT_FOUND' },
      { status: 404 }
    )
  }

  const { exercises, ...workoutFields } = parsed.data

  // Update workout metadata (only fields present in body are updated)
  if (Object.keys(workoutFields).length > 0) {
    const updatePayload: Record<string, unknown> = { ...workoutFields }
    if (workoutFields.equipment_available !== undefined) {
      updatePayload.equipment_available = workoutFields.equipment_available as unknown as Json
    }

    const { error: updateError } = await supabase
      .from('workouts')
      .update(updatePayload as TablesUpdate<'workouts'>)
      .eq('id', workoutId)
      .eq('trainer_id', trainerId)

    if (updateError) {
      return NextResponse.json(
        { error: 'Failed to update workout', code: 'UPDATE_FAILED' },
        { status: 500 }
      )
    }
  }

  // Replace all exercises — delete existing, insert new.
  // Not atomic: if insert fails, workout has no exercises. Acceptable given
  // no transaction support in the Supabase JS client (documented in docs/06 Step 9).
  const { error: deleteError } = await supabase
    .from('workout_exercises')
    .delete()
    .eq('workout_id', workoutId)

  if (deleteError) {
    return NextResponse.json(
      { error: 'Failed to update exercises', code: 'UPDATE_FAILED' },
      { status: 500 }
    )
  }

  const newExercises = exercises.map(({ exercise_id, name, sets, reps, weight, duration_sec, trainer_cue, modifications }, index) => ({
    workout_id: workoutId,
    exercise_id: exercise_id ?? null,
    name: name ?? null,
    sets: sets ?? null,
    reps: reps ?? null,
    weight: weight ?? null,
    duration_sec: duration_sec ?? null,
    trainer_cue: trainer_cue ?? null,
    modifications: modifications ?? null,
    order_index: index,
  }))

  const { data: insertedExercises, error: insertError } = await supabase
    .from('workout_exercises')
    .insert(newExercises)
    .select()

  if (insertError) {
    return NextResponse.json(
      { error: 'Failed to save exercises', code: 'UPDATE_FAILED' },
      { status: 500 }
    )
  }

  return NextResponse.json({ data: { exercises: insertedExercises ?? [] } })
}
