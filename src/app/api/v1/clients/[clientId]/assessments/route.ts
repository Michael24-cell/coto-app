import { validateTrainer } from '@/lib/supabase/middleware'
import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'
import { AssessmentSchema } from '@/lib/validation'

interface Params {
  params: Promise<{ clientId: string }>
}

export async function GET(request: NextRequest, { params }: Params) {
  const { trainerId, error } = await validateTrainer(request)
  if (error) return error

  const { clientId } = await params

  const supabase = await createClient()
  const { data, error: queryError } = await supabase
    .from('assessments')
    .select('*')
    .eq('client_id', clientId)
    .eq('trainer_id', trainerId)
    .order('date', { ascending: false })

  if (queryError) {
    return NextResponse.json(
      { error: 'Failed to fetch assessments', code: 'QUERY_ERROR' },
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

  const parsed = AssessmentSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', code: 'VALIDATION_ERROR', details: parsed.error.flatten() },
      { status: 400 }
    )
  }

  const supabase = await createClient()

  // Confirm the client belongs to this trainer before attaching an assessment.
  const { data: client } = await supabase
    .from('clients')
    .select('id')
    .eq('id', clientId)
    .eq('trainer_id', trainerId)
    .is('deleted_at', null)
    .single()

  if (!client) {
    return NextResponse.json(
      { error: 'Client not found', code: 'NOT_FOUND' },
      { status: 404 }
    )
  }

  // assessment_type is derived server-side, never trusted from the payload.
  const { count, error: countError } = await supabase
    .from('assessments')
    .select('id', { count: 'exact', head: true })
    .eq('client_id', clientId)
    .eq('trainer_id', trainerId)

  if (countError) {
    return NextResponse.json(
      { error: 'Failed to create assessment', code: 'QUERY_ERROR' },
      { status: 500 }
    )
  }

  const assessment_type = count && count > 0 ? 'periodic' : 'initial'

  const { data, error: insertError } = await supabase
    .from('assessments')
    .insert({
      ...parsed.data,
      client_id: clientId,
      trainer_id: trainerId,
      assessment_type,
    })
    .select()
    .single()

  if (insertError) {
    return NextResponse.json(
      { error: 'Failed to create assessment', code: 'INSERT_ERROR' },
      { status: 500 }
    )
  }

  return NextResponse.json({ data }, { status: 201 })
}
