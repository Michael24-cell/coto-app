import { validateTrainer } from '@/lib/supabase/middleware'
import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'
import { TrainerProfileSchema } from '@/lib/validation'

export async function GET(request: NextRequest) {
  const { trainerId, error } = await validateTrainer(request)
  if (error) return error

  const supabase = await createClient()
  const { data, error: queryError } = await supabase
    .from('trainers')
    .select('*')
    .eq('id', trainerId)
    .single()

  if (queryError || !data) {
    return NextResponse.json(
      { error: 'Trainer not found', code: 'NOT_FOUND' },
      { status: 404 }
    )
  }

  return NextResponse.json({ data })
}

export async function PATCH(request: NextRequest) {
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

  const parsed = TrainerProfileSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', code: 'VALIDATION_ERROR', details: parsed.error.flatten() },
      { status: 400 }
    )
  }

  const supabase = await createClient()
  const { data, error: updateError } = await supabase
    .from('trainers')
    .update(parsed.data)
    .eq('id', trainerId)
    .select()
    .single()

  if (updateError || !data) {
    return NextResponse.json(
      { error: 'Failed to update trainer', code: 'UPDATE_ERROR' },
      { status: 500 }
    )
  }

  return NextResponse.json({ data })
}
