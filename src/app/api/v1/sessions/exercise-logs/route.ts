import { validateTrainer } from '@/lib/supabase/middleware'
import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'
import { SyncExerciseLogsSchema } from '@/lib/validation'

export async function POST(request: NextRequest) {
  const { trainerId, error } = await validateTrainer(request)
  if (error) return error

  // trainerId used only to confirm auth — RLS on session_exercise_logs enforces ownership
  // via the parent session_logs row (session_exercise_logs_own_trainer policy).
  void trainerId

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON', code: 'INVALID_JSON' },
      { status: 400 }
    )
  }

  const parsed = SyncExerciseLogsSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', code: 'VALIDATION_ERROR', details: parsed.error.flatten() },
      { status: 400 }
    )
  }

  const synced_at = new Date().toISOString()

  const rows = parsed.data.logs.map(log => ({
    id: log.id,
    session_log_id: log.session_log_id,
    workout_exercise_id: log.workout_exercise_id ?? null,
    actual_sets: log.actual_sets ?? null,
    actual_reps: log.actual_reps ?? null,
    actual_weight: log.actual_weight ?? null,
    modification_made: log.modification_made ?? null,
    pain_noted: log.pain_noted,
    synced_at,
    created_at: log.created_at,
  }))

  const supabase = await createClient()

  const { error: upsertError } = await supabase
    .from('session_exercise_logs')
    .upsert(rows, { onConflict: 'id' })

  if (upsertError) {
    return NextResponse.json(
      { error: 'Failed to sync logs', code: 'SYNC_ERROR' },
      { status: 500 }
    )
  }

  return NextResponse.json({ data: { synced: rows.length } })
}
