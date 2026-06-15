import { createClient } from '@/lib/supabase/server'
import { notFound, redirect } from 'next/navigation'
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'
import { AssessmentForm } from './AssessmentForm'
import type { ClientRow } from '@/types/app.types'

interface Props {
  params: Promise<{ clientId: string }>
}

export default async function AssessmentPage({ params }: Props) {
  const { clientId } = await params

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  // Cast required: JSONB narrowing boundary — see docs/06 Step 4 note.
  const { data: client } = (await supabase
    .from('clients')
    .select('*')
    .eq('id', clientId)
    .eq('trainer_id', user.id)
    .is('deleted_at', null)
    .single()) as unknown as { data: ClientRow | null }

  if (!client) notFound()

  // Fetch the most recent assessment to determine initial vs. follow-up.
  // RLS scopes this to the authenticated trainer's own assessments.
  const { data: previousAssessment } = await supabase
    .from('assessments')
    .select('date')
    .eq('client_id', clientId)
    .order('date', { ascending: false })
    .limit(1)
    .maybeSingle()

  const isInitial = !previousAssessment

  return (
    <ErrorBoundary section="assessment">
      <AssessmentForm
        clientId={client.id}
        clientName={client.name}
        isInitial={isInitial}
        previousDate={previousAssessment?.date ?? null}
      />
    </ErrorBoundary>
  )
}
