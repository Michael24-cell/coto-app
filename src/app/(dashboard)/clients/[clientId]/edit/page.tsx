import { createClient } from '@/lib/supabase/server'
import { notFound, redirect } from 'next/navigation'
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'
import { ClientEditForm } from './ClientEditForm'
import type { ClientRow } from '@/types/app.types'

interface Props {
  params: Promise<{ clientId: string }>
}

export default async function EditClientPage({ params }: Props) {
  const { clientId } = await params

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  // Cast required: database.types.ts is a stub until real Supabase types are generated.
  const { data: client } = (await supabase
    .from('clients')
    .select('*')
    .eq('id', clientId)
    .eq('trainer_id', user.id)
    .is('deleted_at', null)
    .single()) as unknown as { data: ClientRow | null }

  if (!client) notFound()

  return (
    <ErrorBoundary section="client-edit">
      <ClientEditForm client={client} />
    </ErrorBoundary>
  )
}
