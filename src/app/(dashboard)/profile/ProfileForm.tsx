'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { cn } from '@/lib/utils'
import type { TrainerRow } from '@/types/app.types'

interface Props {
  trainer: TrainerRow
  mode: 'setup' | 'edit'
}

export function ProfileForm({ trainer, mode }: Props) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [name, setName] = useState(trainer.name ?? '')
  const [businessName, setBusinessName] = useState(trainer.business_name ?? '')
  const [logoFile, setLogoFile] = useState<File | null>(null)
  const [logoPreview, setLogoPreview] = useState<string | null>(trainer.logo_url ?? null)
  const objectUrlRef = useRef<string | null>(null)

  // Revoke object URL on unmount to avoid memory leak
  useEffect(() => {
    return () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current)
    }
  }, [])

  function handleLogoChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current)
    const url = URL.createObjectURL(file)
    objectUrlRef.current = url
    setLogoPreview(url)
    setLogoFile(file)
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    try {
      let logo_url: string | undefined

      if (logoFile) {
        const formData = new FormData()
        formData.append('file', logoFile)
        const logoRes = await fetch('/api/v1/trainer/logo', {
          method: 'POST',
          body: formData,
        })
        const logoJson = await logoRes.json()
        if (!logoRes.ok) {
          setError(logoJson.error ?? 'Failed to upload logo.')
          return
        }
        logo_url = logoJson.data.logo_url
      }

      const res = await fetch('/api/v1/trainer', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          business_name: businessName.trim() || undefined,
          ...(logo_url && { logo_url }),
        }),
      })
      const json = await res.json()
      if (!res.ok) {
        setError(json.error ?? 'Failed to save profile.')
        return
      }

      router.push('/clients')
      router.refresh()
    } catch {
      setError('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const initials = name
    .split(' ')
    .map((n) => n[0])
    .filter(Boolean)
    .join('')
    .toUpperCase()
    .slice(0, 2)

  return (
    <div className="max-w-lg mx-auto">
      {/* Page header */}
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-semibold text-text-primary">
          {mode === 'setup' ? 'Set up your profile' : 'Edit your profile'}
        </h1>
        <p className="font-sans text-sm text-text-secondary mt-1">
          Your name appears on every workout sheet and progress report you generate.
        </p>
      </div>

      <form onSubmit={handleSave} className="flex flex-col gap-5">

        {/* Logo */}
        <div className="card-secondary flex flex-col gap-4">
          <p className="font-sans text-sm font-semibold text-text-primary">Logo</p>
          <div className="flex items-center gap-4">
            {/* Preview */}
            <div className="w-16 h-16 rounded-md overflow-hidden bg-bg-tertiary flex items-center justify-center flex-shrink-0">
              {logoPreview ? (
                <Image
                  src={logoPreview}
                  alt="Logo preview"
                  width={64}
                  height={64}
                  className="w-full h-full object-cover"
                  unoptimized={logoPreview.startsWith('blob:')}
                />
              ) : (
                <span className="font-sans text-lg font-semibold text-text-secondary">
                  {initials || '—'}
                </span>
              )}
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="logo-upload"
                className={cn(
                  'btn-secondary cursor-pointer inline-flex items-center justify-center',
                  'min-h-[var(--touch-target-min)]'
                )}
              >
                {logoPreview ? 'Change logo' : 'Upload logo'}
              </label>
              <input
                id="logo-upload"
                type="file"
                accept="image/*"
                onChange={handleLogoChange}
                className="sr-only"
              />
              <p className="font-sans text-xs text-text-tertiary">
                Square image recommended. JPG or PNG.
              </p>
            </div>
          </div>
        </div>

        {/* Display name */}
        <div className="card-secondary flex flex-col gap-2">
          <label className="input-label" htmlFor="display-name">
            Display name <span className="text-status-error">*</span>
          </label>
          <input
            id="display-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="input"
            placeholder="Your name"
            required
          />
          <p className="font-sans text-xs text-text-tertiary">
            Appears on workout sheets and reports.
          </p>
        </div>

        {/* Business name */}
        <div className="card-secondary flex flex-col gap-2">
          <label className="input-label" htmlFor="business-name">
            Business name <span className="font-sans text-xs text-text-tertiary font-normal">(optional)</span>
          </label>
          <input
            id="business-name"
            type="text"
            value={businessName}
            onChange={(e) => setBusinessName(e.target.value)}
            className="input"
            placeholder="e.g. Coto Fitness"
          />
          <p className="font-sans text-xs text-text-tertiary">
            Appears larger on printed output, above your name.
          </p>
        </div>

        {error && (
          <p className="font-sans text-sm text-status-error">{error}</p>
        )}

        {/* Actions */}
        <div className="flex gap-3 pb-8">
          {mode === 'edit' && (
            <button
              type="button"
              onClick={() => router.push('/clients')}
              className="btn-ghost"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            disabled={loading}
            className={cn(
              'btn-primary flex-1',
              loading && 'opacity-60 cursor-not-allowed'
            )}
          >
            {loading
              ? 'Saving...'
              : mode === 'setup'
                ? 'Save & continue'
                : 'Save changes'}
          </button>
        </div>
      </form>
    </div>
  )
}
