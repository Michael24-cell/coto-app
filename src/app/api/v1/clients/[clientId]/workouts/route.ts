import { validateTrainer } from '@/lib/supabase/middleware'
import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'
import { CreateWorkoutSchema } from '@/lib/validation'
import { createWorkoutWithExercises } from '@/lib/workout-transaction'
import type { Json } from '@/types/database.types'

interface Params {
  params: Promise<{ clientId: string }>
}

export async function GET(request: NextRequest, { params }: Params) {
  const { trainerId, error } = await validateTrainer(request)
  if (error) return error

  const { clientId } = await params

  const supabase = await createClient()
  const { data, error: queryError } = await supabase
    .from('workouts')
    .select('*')
    .eq('client_id', clientId)
    .eq('trainer_id', trainerId)
    .is('deleted_at', null)
    .order('date', { ascending: false })

  if (queryError) {
    return NextResponse.json(
      { error: 'Failed to fetch workouts', code: 'QUERY_ERROR' },
      { status: 500 }
    )
  }

  return NextResponse.json({ data })
}

export async function POST(request: NextRequest, { params }: Params) {
  const { trainerId, error } = await validateTrainer(request)
  if (error) return error

  const { clientId } = await params

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON', code: 'INVALID_JSON' },
      { status: 400 }
    )
  }

  const parsed = CreateWorkoutSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', code: 'VALIDATION_ERROR', details: parsed.error.flatten() },
      { status: 400 }
    )
  }

  const supabase = await createClient()

  // Verify client belongs to this trainer before creating a workout
  const { data: clientCheck } = await supabase
    .from('clients')
    .select('id')
    .eq('id', clientId)
    .eq('trainer_id', trainerId)
    .is('deleted_at', null)
    .maybeSingle()

  if (!clientCheck) {
    return NextResponse.json(
      { error: 'Client not found', code: 'NOT_FOUND' },
      { status: 404 }
    )
  }

  const { exercises, ...workoutFields } = parsed.data

  const dbExercises = exercises.map(({ exercise_id, name, sets, reps, weight, duration_sec, trainer_cue, modifications, order_index }) => ({
    exercise_id: exercise_id ?? null,
    name: name ?? null,
    sets: sets ?? null,
    reps: reps ?? null,
    weight: weight ?? null,
    duration_sec: duration_sec ?? null,
    trainer_cue: trainer_cue ?? null,
    modifications: modifications ?? null,
    order_index,
  }))

  const result = await createWorkoutWithExercises(
    {
      ...workoutFields,
      client_id: clientId,
      trainer_id: trainerId,
      equipment_available: workoutFields.equipment_available as unknown as Json,
    },
    dbExercises
  )

  if ('error' in result) {
    return NextResponse.json(
      { error: result.error, code: 'CREATE_FAILED' },
      { status: 500 }
    )
  }

  return NextResponse.json({ data: result }, { status: 201 })
}
