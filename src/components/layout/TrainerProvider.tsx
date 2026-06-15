'use client'

import { TrainerContext } from '@/hooks/useTrainer'
import type { TrainerRow } from '@/types/app.types'

export function TrainerProvider({
  trainer,
  children,
}: {
  trainer: TrainerRow
  children: React.ReactNode
}) {
  return (
    <TrainerContext.Provider value={trainer}>
      {children}
    </TrainerContext.Provider>
  )
}
