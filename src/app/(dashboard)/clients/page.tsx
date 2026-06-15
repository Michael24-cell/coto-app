import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { UserPlus } from 'lucide-react'
import { ClientCard } from '@/components/clients/ClientCard'
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'
import type { ClientRow } from '@/types/app.types'

export default async function ClientsPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  // Cast required: database.types.ts is a stub until real Supabase types are generated.
  const { data: clients } = (await supabase
    .from('clients')
    .select('*')
    .eq('trainer_id', user.id)
    .eq('status', 'active')
    .is('deleted_at', null)
    .order('created_at', { ascending: false })) as unknown as {
    data: ClientRow[] | null
  }

  const activeClients = clients ?? []

  return (
    <ErrorBoundary section="clients-list">
      <div>
        {/* Page header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="heading-page">Your Clients</h1>
            <p className="body-sm mt-1">
              {activeClients.length === 0
                ? 'No active clients yet'
                : activeClients.length === 1
                  ? '1 active client'
                  : `${activeClients.length} active clients`}
            </p>
          </div>

          <Link
            href="/clients/new"
            className="btn-primary inline-flex items-center gap-2"
          >
            <UserPlus size={16} aria-hidden="true" />
            Add client
          </Link>
        </div>

        {/* Client grid or empty state */}
        {activeClients.length === 0 ? (
          <div className="card-secondary flex flex-col items-center justify-center py-16 text-center">
            <p className="heading-card mb-2">No clients yet</p>
            <p className="body-sm mb-6">
              Add your first client to get started.
            </p>
            <Link
              href="/clients/new"
              className="btn-primary inline-flex items-center gap-2"
            >
              <UserPlus size={16} aria-hidden="true" />
              Add your first client
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {activeClients.map((client) => (
              <ClientCard key={client.id} client={client} />
            ))}
          </div>
        )}
      </div>
    </ErrorBoundary>
  )
}
