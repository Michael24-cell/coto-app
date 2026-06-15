import { validateTrainer } from '@/lib/supabase/middleware'
import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'
import { CreateSessionSchema } from '@/lib/validation'
import type { TablesInsert } from '@/types/database.types'

export async function POST(request: NextRequest) {
  const { trainerId, error } = await validateTrainer(request)
  if (error) return error

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON', code: 'INVALID_JSON' },
      { status: 400 }
    )
  }

  const parsed = CreateSessionSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', code: 'VALIDATION_ERROR', details: parsed.error.flatten() },
      { status: 400 }
    )
  }

  const { id, workout_id, client_id, completed, logged_at } = parsed.data

  const supabase = await createClient()

  // Verify workout ownership before creating session — prevents cross-tenant insert
  const { data: workout } = await supabase
    .from('workouts')
    .select('id')
    .eq('id', workout_id)
    .eq('trainer_id', trainerId)
    .eq('client_id', client_id)
    .is('deleted_at', null)
    .maybeSingle()

  if (!workout) {
    return NextResponse.json(
      { error: 'Workout not found', code: 'WORKOUT_NOT_FOUND' },
      { status: 404 }
    )
  }

  const insertPayload: TablesInsert<'session_logs'> = {
    workout_id,
    client_id,
    trainer_id: trainerId,
    completed,
    logged_at: logged_at ?? new Date().toISOString(),
  }
  if (id) insertPayload.id = id

  const { data, error: insertError } = await supabase
    .from('session_logs')
    .insert(insertPayload)
    .select()
    .single()

  if (insertError) {
    return NextResponse.json(
      { error: 'Failed to create session', code: 'INSERT_ERROR' },
      { status: 500 }
    )
  }

  return NextResponse.json({ data }, { status: 201 })
}
