import { validateTrainer } from '@/lib/supabase/middleware'
import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const { trainerId, error } = await validateTrainer(request)
  if (error) return error

  const q = request.nextUrl.searchParams.get('q') ?? ''
  if (q.trim().length < 2) {
    return NextResponse.json({ data: [] })
  }

  const supabase = await createClient()
  const { data, error: queryError } = await supabase
    .from('exercises')
    .select('id, name, category, default_cue')
    .ilike('name', `%${q}%`)
    .or(`trainer_id.is.null,trainer_id.eq.${trainerId}`)
    .neq('is_archived', true)
    .order('trainer_id', { ascending: true, nullsFirst: false })
    .limit(10)

  if (queryError) {
    return NextResponse.json(
      { error: 'Failed to search exercises', code: 'QUERY_ERROR' },
      { status: 500 }
    )
  }

  return NextResponse.json({ data: data ?? [] })
}
