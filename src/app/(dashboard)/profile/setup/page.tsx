import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'
import { ProfileForm } from '../ProfileForm'
import type { TrainerRow } from '@/types/app.types'

export default async function ProfileSetupPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  // Cast required: role is string | null in generated types, TrainerRow narrows it to TrainerRole.
  const { data: trainer } = (await supabase
    .from('trainers')
    .select('*')
    .eq('id', user.id)
    .single()) as unknown as { data: TrainerRow | null }

  if (!trainer) redirect('/login')

  return (
    <ErrorBoundary section="profile-setup">
      <ProfileForm trainer={trainer} mode="setup" />
    </ErrorBoundary>
  )
}
