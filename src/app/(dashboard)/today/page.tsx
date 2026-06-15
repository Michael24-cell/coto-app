import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { format, formatDistanceToNow, parseISO } from 'date-fns'
import { CalendarDays, AlertTriangle, Clock } from 'lucide-react'
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'

type TodayWorkoutRow = {
  id: string
  date: string
  session_focus: string | null
  session_length_min: number | null
  intensity: string | null
  client_id: string
  clients: {
    id: string
    name: string
    medical_flags: unknown // JSONB — only checked for array presence
  } | null
}

type RecentSessionRow = {
  id: string
  logged_at: string
  client_id: string
  clients: {
    id: string
    name: string
  } | null
}

function hasMedicalFlags(flags: unknown): boolean {
  return Array.isArray(flags) && flags.length > 0
}

export default async function TodayPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // Use local date string for the workout date comparison
  const today = new Date().toISOString().split('T')[0]
  const sevenDaysAgo = new Date(new Date().getTime() - 7 * 24 * 60 * 60 * 1000).toISOString()

  // Today's workouts with client name and safety data — descending so the
  // most recently saved workout per client appears first after deduplication.
  const { data: rawTodayWorkouts } = await supabase
    .from('workouts')
    .select('id, date, session_focus, session_length_min, intensity, client_id, clients(id, name, medical_flags)')
    .eq('trainer_id', user.id)
    .eq('date', today)
    .is('deleted_at', null)
    .order('created_at', { ascending: false })

  const allTodayWorkouts = (rawTodayWorkouts ?? []) as unknown as TodayWorkoutRow[]
  // todayClientIds covers ALL clients with any workout today (for recent-client exclusion)
  const todayClientIds = new Set(allTodayWorkouts.map((w) => w.client_id))
  // Deduplicate to one card per client — first in descending order = most recent workout
  const seenWorkoutClients = new Set<string>()
  const todayWorkouts = allTodayWorkouts.filter(w => {
    if (seenWorkoutClients.has(w.client_id)) return false
    seenWorkoutClients.add(w.client_id)
    return true
  })

  // Recent sessions (last 7 days) — deduplicated to one row per client, most recent first
  const { data: rawRecentSessions } = await supabase
    .from('session_logs')
    .select('id, logged_at, client_id, clients(id, name)')
    .eq('trainer_id', user.id)
    .gte('logged_at', sevenDaysAgo)
    .order('logged_at', { ascending: false })
    .limit(30)

  const seenClientIds = new Set<string>()
  const recentClients = ((rawRecentSessions ?? []) as unknown as RecentSessionRow[])
    .filter((s) => {
      if (!s.client_id || todayClientIds.has(s.client_id)) return false
      if (seenClientIds.has(s.client_id)) return false
      seenClientIds.add(s.client_id)
      return true
    })
    .slice(0, 5)

  const todayFormatted = format(new Date(), "EEEE, MMMM d")
  const sessionCountLabel =
    todayWorkouts.length === 0
      ? 'No sessions planned for today'
      : todayWorkouts.length === 1
        ? '1 session planned'
        : `${todayWorkouts.length} sessions planned`

  return (
    <ErrorBoundary section="today">
      <div>
        {/* Page header */}
        <div className="mb-8">
          <h1 className="heading-page">{todayFormatted}</h1>
          <p className="body-sm mt-1">{sessionCountLabel}</p>
        </div>

        {/* Today's sessions */}
        {todayWorkouts.length > 0 && (
          <section className="mb-8">
            <p className="overline mb-3">Today</p>
            <div className="flex flex-col gap-3">
              {todayWorkouts.map((workout) => {
                const showFlags = hasMedicalFlags(workout.clients?.medical_flags)
                return (
                  <Link
                    key={workout.id}
                    href={`/today/${workout.client_id}/prep`}
                    className="card block hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        <p className="heading-card mb-1">
                          {workout.clients?.name ?? 'Unknown client'}
                        </p>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 body-sm">
                          {workout.session_focus && (
                            <span>{workout.session_focus}</span>
                          )}
                          {workout.session_length_min != null && (
                            <>
                              {workout.session_focus && (
                                <span className="text-border-medium" aria-hidden="true">·</span>
                              )}
                              <span className="flex items-center gap-1">
                                <Clock size={12} aria-hidden="true" />
                                {workout.session_length_min} min
                              </span>
                            </>
                          )}
                          {workout.intensity && (
                            <>
                              <span className="text-border-medium" aria-hidden="true">·</span>
                              <span>{workout.intensity}</span>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="flex flex-col items-end gap-2 shrink-0">
                        {showFlags && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-status-warning-bg text-status-warning font-sans text-xs font-medium">
                            <AlertTriangle size={11} aria-hidden="true" />
                            Medical flags
                          </span>
                        )}
                        <span className="font-sans text-sm font-medium text-text-primary">
                          Prepare →
                        </span>
                      </div>
                    </div>
                  </Link>
                )
              })}
            </div>
          </section>
        )}

        {/* Recent clients */}
        {recentClients.length > 0 && (
          <section className="mb-8">
            <p className="overline mb-3">Recent Clients</p>
            <div className="flex flex-col gap-3">
              {recentClients.map((session) => (
                <div
                  key={session.id}
                  className="card-secondary flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <p className="heading-card">
                      {session.clients?.name ?? 'Unknown client'}
                    </p>
                    <p className="body-sm mt-0.5">
                      {formatDistanceToNow(parseISO(session.logged_at), {
                        addSuffix: true,
                      })}
                    </p>
                  </div>
                  <Link
                    href={`/clients/${session.client_id}/workouts/new`}
                    className="btn-ghost text-sm shrink-0"
                  >
                    Build session
                  </Link>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Empty state */}
        {todayWorkouts.length === 0 && recentClients.length === 0 && (
          <div className="card-secondary flex flex-col items-center justify-center py-16 text-center">
            <CalendarDays
              size={32}
              className="text-text-secondary mb-4"
              aria-hidden="true"
            />
            <p className="heading-card mb-2">No sessions today</p>
            <p className="body-sm mb-6 max-w-xs">
              Build a workout for today&apos;s date and it will appear here. Your recent clients will also show up as quick links.
            </p>
            <Link href="/clients" className="btn-secondary">
              View clients
            </Link>
          </div>
        )}
      </div>
    </ErrorBoundary>
  )
}
