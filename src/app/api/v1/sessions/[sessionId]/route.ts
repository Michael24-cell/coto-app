import { validateTrainer } from '@/lib/supabase/middleware'
import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'
import { UpdateSessionNotesSchema } from '@/lib/validation'

interface Params {
  params: Promise<{ sessionId: string }>
}

export async function PATCH(request: NextRequest, { params }: Params) {
  const { trainerId, error } = await validateTrainer(request)
  if (error) return error

  const { sessionId } = await params

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON', code: 'INVALID_JSON' },
      { status: 400 }
    )
  }

  const parsed = UpdateSessionNotesSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', code: 'VALIDATION_ERROR', details: parsed.error.flatten() },
      { status: 400 }
    )
  }

  const supabase = await createClient()

  const { data, error: updateError } = await supabase
    .from('session_logs')
    .update(parsed.data)
    .eq('id', sessionId)
    .eq('trainer_id', trainerId)
    .select()
    .single()

  if (updateError) {
    return NextResponse.json(
      { error: 'Failed to update session', code: 'UPDATE_ERROR' },
      { status: 500 }
    )
  }

  return NextResponse.json({ data })
}
