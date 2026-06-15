// App-specific derived types. Built on top of database.types.ts.
// Add types here as features are implemented in each increment.

import type { Database } from './database.types'

export type ProfileCompleteness = 'minimal' | 'standard' | 'full'

export type ClientStatus = 'active' | 'inactive' | 'archived'

export type TrainerRole = 'trainer' | 'admin'

// JSONB sub-types for client fields
export interface ClientGoal {
  text: string
  primary?: boolean
}

export interface ClientLimitation {
  text: string
}

export interface ClientMedicalFlag {
  condition: string
  note?: string
}

// ClientRow derives from the generated clients.Row type so new scalar columns flow
// through automatically when types are regenerated. JSONB columns and CHECK-constraint
// columns are overridden with app-specific types because the generator cannot infer
// their internal structure.
type _DbClientRow = Database['public']['Tables']['clients']['Row']

export type ClientRow = Omit<
  _DbClientRow,
  | 'goals'
  | 'limitations'
  | 'medical_flags'
  | 'equipment_preferences'
  | 'liked_exercises'
  | 'disliked_exercises'
  | 'profile_completeness'
  | 'status'
  | 'parq_on_file'
  | 'waiver_on_file'
> & {
  goals: ClientGoal[]
  limitations: ClientLimitation[]
  medical_flags: ClientMedicalFlag[]
  equipment_preferences: string[]
  liked_exercises: string[]
  disliked_exercises: string[]
  profile_completeness: ProfileCompleteness
  status: ClientStatus
  // DB column is nullable (DEFAULT false) but every insert path sets an explicit value.
  parq_on_file: boolean
  waiver_on_file: boolean
}

// TrainerRow derives from the generated trainers.Row type. Only role is overridden
// because the generator emits string | null for CHECK-constrained columns.
// JSONB fields (default_warmup, default_cooldown, preferred_cues) are left as
// Json | null from the generated type — they are unused in Increment 1.
type _DbTrainerRow = Database['public']['Tables']['trainers']['Row']

export type TrainerRow = Omit<_DbTrainerRow, 'role'> & {
  role: TrainerRole
}
