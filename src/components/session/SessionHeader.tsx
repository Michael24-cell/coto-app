'use client'

import { Timer, LogOut } from 'lucide-react'
import type { ClientMedicalFlag } from '@/types/app.types'

interface Props {
  clientName: string
  sessionFocus: string | null
  medicalFlags: ClientMedicalFlag[]
  emergencyContactName: string | null
  emergencyContactPhone: string | null
  timerRemaining: number | null
  timerRunning: boolean
  pendingCount: number
  syncing: boolean
  onTimerClick: () => void
  onEndSession: () => void
}

function formatSeconds(s: number): string {
  const m = Math.floor(s / 60)
  const sec = s % 60
  return `${m}:${String(sec).padStart(2, '0')}`
}

export function SessionHeader({
  clientName,
  sessionFocus,
  medicalFlags,
  emergencyContactName,
  emergencyContactPhone,
  timerRemaining,
  timerRunning,
  pendingCount,
  syncing,
  onTimerClick,
  onEndSession,
}: Props) {
  const hasSafetyInfo = medicalFlags.length > 0 || !!emergencyContactName

  return (
    <header className="session-header flex-shrink-0 flex flex-col items-start">
      {/* Name + actions row */}
      <div className="flex items-start justify-between gap-4 w-full">
        <div className="min-w-0">
          <p className="session-client-name truncate">{clientName}</p>
          {sessionFocus && (
            <p className="font-sans text-sm text-text-inverse-secondary mt-0.5 truncate">
              {sessionFocus}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* Sync status */}
          {pendingCount > 0 && (
            <span className="font-sans text-xs text-text-inverse-secondary flex items-center gap-1.5">
              <span
                className={`w-2 h-2 rounded-full ${syncing ? 'bg-accent-complete animate-pulse' : 'bg-status-warning'}`}
              />
              {syncing ? 'Syncing…' : `${pendingCount} unsaved`}
            </span>
          )}

          {/* Rest timer — label visible so trainer knows what it does */}
          <button
            onClick={onTimerClick}
            className="min-h-[44px] flex items-center justify-center gap-1.5 px-3 rounded-lg border border-border-inverse text-text-inverse-secondary hover:text-text-inverse hover:border-text-inverse-secondary transition-colors font-sans text-sm"
            aria-label="Rest timer"
          >
            <Timer size={16} aria-hidden="true" />
            <span className={timerRunning && timerRemaining ? 'text-accent-complete tabular-nums' : ''}>
              {timerRemaining !== null && timerRemaining > 0
                ? formatSeconds(timerRemaining)
                : 'Rest'}
            </span>
          </button>

          {/* Visual separator */}
          <div className="w-px h-5 bg-border-inverse" aria-hidden="true" />

          {/* End session */}
          <button
            onClick={onEndSession}
            className="min-h-[44px] flex items-center gap-2 px-4 py-2 rounded-lg text-text-inverse-secondary hover:text-text-inverse hover:bg-white/10 transition-colors font-sans text-sm"
          >
            <LogOut size={15} aria-hidden="true" />
            End
          </button>
        </div>
      </div>

      {/* Medical flags + emergency contact — always visible, never collapsed */}
      {hasSafetyInfo && (
        <div className="session-flags mt-3">
          {medicalFlags.map((flag, i) => (
            <span key={i} className="flag-medical font-sans text-xs px-3 py-1 rounded-full border">
              ⚠ {flag.condition}
              {flag.note ? ` — ${flag.note}` : ''}
            </span>
          ))}
          {emergencyContactName && (
            <span className="flag-emergency font-sans text-xs px-3 py-1 rounded-full border">
              Emergency: {emergencyContactName}
              {emergencyContactPhone && (
                <>
                  {' — '}
                  <a
                    href={`tel:${emergencyContactPhone.replace(/\D/g, '')}`}
                    className="underline underline-offset-2"
                    onClick={e => e.stopPropagation()}
                  >
                    {emergencyContactPhone}
                  </a>
                </>
              )}
            </span>
          )}
        </div>
      )}
    </header>
  )
}
