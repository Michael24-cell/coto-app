import { validateTrainer } from '@/lib/supabase/middleware'
import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'
import { FullClientSchema } from '@/lib/validation'
import { calculateCompleteness } from '@/lib/completeness'
import type { TablesUpdate } from '@/types/database.types'

interface Params {
  params: Promise<{ clientId: string }>
}

export async function PATCH(request: NextRequest, { params }: Params) {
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
  const { data, error: updateError } = await supabase
    .from('clients')
    .update({ ...clientData, profile_completeness } as TablesUpdate<'clients'>)
    .eq('id', clientId)
    .eq('trainer_id', trainerId)
    .is('deleted_at', null)
    .select()
    .single()

  if (updateError) {
    return NextResponse.json(
      { error: 'Failed to save client', code: 'UPDATE_ERROR', details: updateError.message },
      { status: 500 }
    )
  }
  if (!data) {
    return NextResponse.json(
      { error: 'Client not found', code: 'NOT_FOUND' },
      { status: 404 }
    )
  }

  return NextResponse.json({ data })
}

export async function DELETE(request: NextRequest, { params }: Params) {
  const { trainerId, error } = await validateTrainer(request)
  if (error) return error

  const { clientId } = await params

  const supabase = await createClient()
  const { data, error: deleteError } = await supabase
    .from('clients')
    .update({ deleted_at: new Date().toISOString(), status: 'archived' })
    .eq('id', clientId)
    .eq('trainer_id', trainerId)
    .is('deleted_at', null)
    .select('id')
    .single()

  if (deleteError || !data) {
    return NextResponse.json(
      { error: 'Client not found', code: 'NOT_FOUND' },
      { status: 404 }
    )
  }

  return NextResponse.json({ data: { id: data.id } })
}
