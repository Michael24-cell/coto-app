import { createClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database.types'

// WARNING: Bypasses RLS. Never expose to browser. Never use in client components.
// Always call the function — never import a shared instance.
export function createAdminClient() {
  return createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  )
}
