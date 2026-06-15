import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

export async function validateTrainer(request: NextRequest): Promise<{
  trainerId: string
  error?: NextResponse
}> {
  const supabase = await createClient()
  const { data: { user }, error } = await supabase.auth.getUser()

  if (error || !user) {
    return {
      trainerId: '',
      error: NextResponse.json(
        { error: 'Unauthorized', code: 'AUTH_REQUIRED' },
        { status: 401 }
      ),
    }
  }

  const { data: trainer } = await supabase
    .from('trainers')
    .select('id')
    .eq('id', user.id)
    .single()

  if (!trainer) {
    return {
      trainerId: '',
      error: NextResponse.json(
        { error: 'Trainer not found', code: 'TRAINER_NOT_FOUND' },
        { status: 403 }
      ),
    }
  }

  return { trainerId: user.id }
}
