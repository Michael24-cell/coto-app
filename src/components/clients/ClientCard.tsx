import Link from 'next/link'
import { AlertTriangle, Pencil } from 'lucide-react'
import type { ClientRow } from '@/types/app.types'

interface ClientCardProps {
  client: ClientRow
}

export function ClientCard({ client }: ClientCardProps) {
  const goals = client.goals ?? []
  const medicalFlags = client.medical_flags ?? []

  const primaryGoal =
    goals.find((g) => g.primary)?.text ?? goals[0]?.text ?? null

  const hasMedicalFlags = medicalFlags.length > 0
  const isIncomplete = client.profile_completeness === 'minimal'

  return (
    <Link
      href={`/clients/${client.id}`}
      className="card block hover:shadow-md transition-shadow duration-150 min-h-[44px]"
    >
      <h2 className="heading-card mb-1">{client.name}</h2>

      <p className="body-sm mb-2">
        {primaryGoal ?? <span className="italic">No goal recorded</span>}
      </p>

      <p className="overline mb-4">No sessions yet</p>

      {(hasMedicalFlags || isIncomplete) && (
        <div className="flex flex-wrap gap-2">
          {hasMedicalFlags && (
            <span className="flag-medical inline-flex items-center gap-1">
              <AlertTriangle size={12} aria-hidden="true" />
              Medical flags on file
            </span>
          )}
          {isIncomplete && (
            <span className="inline-flex items-center gap-1 font-sans text-xs text-text-tertiary border border-border-subtle rounded px-2 py-1">
              <Pencil size={11} aria-hidden="true" />
              Profile incomplete
            </span>
          )}
        </div>
      )}
    </Link>
  )
}
