import { validateTrainer } from '@/lib/supabase/middleware'
import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

interface Params {
  params: Promise<{ clientId: string }>
}

export async function GET(request: NextRequest, { params }: Params) {
  const { trainerId, error } = await validateTrainer(request)
  if (error) return error

  const { clientId } = await params

  const supabase = await createClient()

  const { data, error: queryError } = await supabase
    .from('session_logs')
    .select('*, workouts(date, session_focus)')
    .eq('client_id', clientId)
    .eq('trainer_id', trainerId)
    .order('logged_at', { ascending: false })

  if (queryError) {
    return NextResponse.json(
      { error: 'Failed to fetch sessions', code: 'QUERY_ERROR' },
      { status: 500 }
    )
  }

  return NextResponse.json({ data })
}
