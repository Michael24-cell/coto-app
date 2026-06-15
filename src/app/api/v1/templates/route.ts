import { validateTrainer } from '@/lib/supabase/middleware'
import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'
import { SaveTemplateSchema } from '@/lib/validation'
import type { Json } from '@/types/database.types'

export async function GET(request: NextRequest) {
  const { trainerId, error } = await validateTrainer(request)
  if (error) return error

  const supabase = await createClient()

  // Trainer custom templates first (non-null trainer_id), then global (null)
  const { data, error: queryError } = await supabase
    .from('workout_templates')
    .select('*')
    .or(`trainer_id.is.null,trainer_id.eq.${trainerId}`)
    .is('deleted_at', null)
    .order('trainer_id', { ascending: true, nullsFirst: false })
    .order('created_at', { ascending: false })

  if (queryError) {
    return NextResponse.json(
      { error: 'Failed to fetch templates', code: 'QUERY_ERROR' },
      { status: 500 }
    )
  }

  return NextResponse.json({ data })
}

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

  const parsed = SaveTemplateSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', code: 'VALIDATION_ERROR', details: parsed.error.flatten() },
      { status: 400 }
    )
  }

  const supabase = await createClient()
  const { data, error: insertError } = await supabase
    .from('workout_templates')
    .insert({
      title: parsed.data.title,
      category: parsed.data.category,
      exercises: parsed.data.exercises as unknown as Json,
      trainer_id: trainerId,
    })
    .select()
    .single()

  if (insertError || !data) {
    return NextResponse.json(
      { error: 'Failed to save template', code: 'CREATE_FAILED' },
      { status: 500 }
    )
  }

  return NextResponse.json({ data }, { status: 201 })
}
