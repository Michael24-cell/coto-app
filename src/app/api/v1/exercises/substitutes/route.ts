import { validateTrainer } from '@/lib/supabase/middleware'
import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const { trainerId, error } = await validateTrainer(request)
  if (error) return error

  const { searchParams } = request.nextUrl
  const category = searchParams.get('category') ?? ''
  const exerciseId = searchParams.get('exerciseId')

  if (!category.trim()) {
    return NextResponse.json({ data: [] })
  }

  const supabase = await createClient()

  let query = supabase
    .from('exercises')
    .select('id, name, category, equipment_needed, default_cue')
    .eq('category', category)
    .or(`trainer_id.is.null,trainer_id.eq.${trainerId}`)
    .neq('is_archived', true)
    .order('trainer_id', { ascending: true, nullsFirst: false })
    .limit(8)

  if (exerciseId) {
    query = query.neq('id', exerciseId)
  }

  const { data, error: queryError } = await query

  if (queryError) {
    return NextResponse.json(
      { error: 'Failed to fetch substitutes', code: 'QUERY_ERROR' },
      { status: 500 }
    )
  }

  return NextResponse.json({ data: data ?? [] })
}
