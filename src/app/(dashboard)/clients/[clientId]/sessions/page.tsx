import { createClient } from '@/lib/supabase/server'
import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import { format, parseISO } from 'date-fns'
import { ArrowLeft } from 'lucide-react'
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'
import type { Database } from '@/types/database.types'

type SessionWithWorkout = Pick<
  Database['public']['Tables']['session_logs']['Row'],
  'id' | 'completed' | 'logged_at' | 'went_well' | 'pain_notes' | 'workout_id'
> & {
  workouts: { date: string; session_focus: string | null } | null
}

function sessionCompletionLabel(completed: string | null): string {
  if (completed === 'full') return 'Session complete'
  if (completed === 'partial') return 'Partial session'
  if (completed === 'skipped') return 'Session skipped'
  return 'Session logged'
}

function sessionBadgeClass(completed: string | null): string {
  if (completed === 'full')
    return 'bg-accent-complete-bg text-accent-complete border border-accent-complete-subtle'
  if (completed === 'partial')
    return 'bg-status-warning-bg text-status-warning border border-status-warning'
  return 'bg-bg-secondary text-text-secondary border border-border-subtle'
}

interface Props {
  params: Promise<{ clientId: string }>
}

export default async function SessionsListPage({ params }: Props) {
  const { clientId } = await params

  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const [{ data: client }, { data: sessions }] = await Promise.all([
    supabase
      .from('clients')
      .select('name')
      .eq('id', clientId)
      .eq('trainer_id', user.id)
      .is('deleted_at', null)
      .maybeSingle(),

    supabase
      .from('session_logs')
      .select(
        'id, completed, logged_at, went_well, pain_notes, workout_id, workouts(date, session_focus)'
      )
      .eq('client_id', clientId)
      .eq('trainer_id', user.id)
      .order('logged_at', { ascending: false }) as unknown as Promise<{
      data: SessionWithWorkout[] | null
    }>,
  ])

  if (!client) notFound()

  const allSessions = sessions ?? []

  return (
    <ErrorBoundary section="sessions-list">
      <div className="space-y-6">
        <div>
          <Link
            href={`/clients/${clientId}`}
            className="inline-flex items-center gap-1.5 font-sans text-sm text-text-secondary hover:text-text-primary transition-colors mb-4"
          >
            <ArrowLeft size={14} aria-hidden="true" />
            Back to {client.name}
          </Link>
          <h1 className="heading-page">{client.name}</h1>
          <p className="font-sans text-sm text-text-secondary mt-1">All sessions</p>
        </div>

        {allSessions.length === 0 ? (
          <p className="body-sm text-text-tertiary">No sessions recorded yet.</p>
        ) : (
          <div className="space-y-3">
            {allSessions.map(session => {
              const sessionDate = format(parseISO(session.logged_at), 'EEEE, MMMM d, yyyy')
              const quickNote = session.went_well || session.pain_notes || null
              return (
                <div key={session.id} className="card-secondary">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-sans text-sm font-medium text-text-primary">
                          {sessionDate}
                        </p>
                        <span
                          className={`font-sans text-xs font-medium px-2.5 py-0.5 rounded-full ${sessionBadgeClass(session.completed)}`}
                        >
                          {sessionCompletionLabel(session.completed)}
                        </span>
                      </div>
                      {session.workouts?.session_focus && (
                        <p className="font-sans text-sm text-text-secondary mt-0.5">
                          {session.workouts.session_focus}
                        </p>
                      )}
                      {quickNote && (
                        <p className="font-sans text-sm italic text-text-tertiary mt-1">
                          {quickNote}
                        </p>
                      )}
                    </div>
                    <Link
                      href={`/clients/${clientId}/workouts/${session.workout_id}`}
                      className="font-sans text-sm text-text-secondary hover:text-text-primary transition-colors underline underline-offset-2 shrink-0 whitespace-nowrap"
                    >
                      View session →
                    </Link>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </ErrorBoundary>
  )
}
