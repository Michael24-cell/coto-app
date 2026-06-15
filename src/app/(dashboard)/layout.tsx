import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { headers } from 'next/headers'
import { TrainerProvider } from '@/components/layout/TrainerProvider'
import { Sidebar } from '@/components/layout/Sidebar'
import type { TrainerRow } from '@/types/app.types'

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  // Cast required: database.types.ts is a stub until real Supabase types are generated.
  // See docs/06-implementation-notes.md — Increment 1, Step 3.
  const { data: trainer } = (await supabase
    .from('trainers')
    .select('*')
    .eq('id', user.id)
    .single()) as unknown as { data: TrainerRow | null }

  if (!trainer) redirect('/login')

  // Redirect new trainers to profile setup if business_name is not set.
  // x-pathname is forwarded by proxy.ts from request.nextUrl.pathname.
  const headersList = await headers()
  const pathname = headersList.get('x-pathname') ?? ''
  const isSetupPage = pathname.includes('/profile/setup')

  if (!trainer.business_name && !isSetupPage) {
    redirect('/profile/setup')
  }

  return (
    <TrainerProvider trainer={trainer}>
      <div className="app-shell">
        <Sidebar />
        <main className="content-area">
          <div className="content-inner">{children}</div>
        </main>
      </div>
    </TrainerProvider>
  )
}
