'use client'

import { createContext, useContext } from 'react'
import type { TrainerRow } from '@/types/app.types'

export const TrainerContext = createContext<TrainerRow | null>(null)

export function useTrainer(): TrainerRow {
  const trainer = useContext(TrainerContext)
  if (!trainer) throw new Error('useTrainer must be used within TrainerProvider')
  return trainer
}
