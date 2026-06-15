import { createClient } from '@/lib/supabase/server'
import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'
import { WorkoutBuilder } from './WorkoutBuilder'

interface Props {
  params: Promise<{ clientId: string }>
  searchParams: Promise<{ edit?: string; returnTo?: string }>
}

export default async function NewWorkoutPage({ params, searchParams }: Props) {
  const { clientId } = await params
  const { edit: initialWorkoutId, returnTo } = await searchParams

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: client } = await supabase
    .from('clients')
    .select('id, name')
    .eq('id', clientId)
    .eq('trainer_id', user.id)
    .is('deleted_at', null)
    .single()

  if (!client) notFound()

  return (
    <div className="max-w-content mx-auto px-4 py-8">
      <div className="mb-8">
        <Link
          href={`/clients/${client.id}`}
          className="inline-flex items-center gap-1.5 font-sans text-sm text-text-secondary hover:text-text-primary transition-colors mb-4"
        >
          ← {client.name}
        </Link>
        <h1 className="heading-page">
          {initialWorkoutId ? 'Edit workout' : `New workout`}
        </h1>
        <p className="font-sans text-sm text-text-secondary mt-1">
          {initialWorkoutId
            ? `Editing plan for ${client.name} — save to update.`
            : `Building for ${client.name}. Save when ready — then start the session from the workout page.`}
        </p>
      </div>
      <ErrorBoundary section="workout-builder">
        <WorkoutBuilder clientId={client.id} clientName={client.name} initialWorkoutId={initialWorkoutId} returnTo={returnTo} />
      </ErrorBoundary>
    </div>
  )
}
