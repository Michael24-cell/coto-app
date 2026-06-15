import { validateTrainer } from '@/lib/supabase/middleware'
import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'
import { FullClientSchema } from '@/lib/validation'
import { calculateCompleteness } from '@/lib/completeness'
import type { TablesInsert } from '@/types/database.types'

export async function GET(request: NextRequest) {
  const { trainerId, error } = await validateTrainer(request)
  if (error) return error

  const supabase = await createClient()
  const { data, error: queryError } = await supabase
    .from('clients')
    .select('*')
    .eq('trainer_id', trainerId)
    .is('deleted_at', null)
    .order('created_at', { ascending: false })

  if (queryError) {
    return NextResponse.json(
      { error: 'Failed to fetch clients', code: 'QUERY_ERROR' },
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

  const parsed = FullClientSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed', code: 'VALIDATION_ERROR', details: parsed.error.flatten() },
      { status: 400 }
    )
  }

  const clientData = parsed.data
  const profile_completeness = calculateCompleteness(clientData)

  const supabase = await createClient()
  const { data, error: insertError } = await supabase
    .from('clients')
    .insert({
      ...clientData,
      trainer_id: trainerId,
      profile_completeness,
      status: 'active',
    } as TablesInsert<'clients'>)
    .select()
    .single()

  if (insertError) {
    return NextResponse.json(
      { error: 'Failed to create client', code: 'INSERT_ERROR' },
      { status: 500 }
    )
  }

  return NextResponse.json({ data }, { status: 201 })
}
