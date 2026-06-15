'use client'

import { useState } from 'react'
import { X } from 'lucide-react'

const TEMPLATE_CATEGORIES = [
  'strength',
  'balance',
  'core',
  'mobility',
  'corrective',
  'recovery',
] as const

interface Props {
  onClose: () => void
  onSave: (title: string, category: string) => Promise<void>
}

export function SaveTemplateModal({ onClose, onSave }: Props) {
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState<string>('strength')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim()) return
    setLoading(true)
    try {
      await onSave(title.trim(), category)
      onClose()
    } catch {
      // Error is handled (toast) in the onSave caller — modal stays open for retry
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center">
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />
      <div className="relative bg-bg-primary rounded-xl shadow-xl w-full max-w-sm mx-4 p-6">
        <div className="flex items-start justify-between mb-5">
          <h2 className="heading-card">Save as template</h2>
          <button
            onClick={onClose}
            className="min-h-touch min-w-[44px] flex items-center justify-center text-text-tertiary hover:text-text-primary transition-colors flex-shrink-0"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label className="input-label" htmlFor="template-title">
              Template name
            </label>
            <input
              id="template-title"
              className="input"
              placeholder="e.g. Senior Strength Circuit"
              value={title}
              onChange={e => setTitle(e.target.value)}
              required
              autoFocus
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="input-label" htmlFor="template-category">
              Category
            </label>
            <select
              id="template-category"
              className="input"
              value={category}
              onChange={e => setCategory(e.target.value)}
            >
              {TEMPLATE_CATEGORIES.map(cat => (
                <option key={cat} value={cat}>
                  {cat.charAt(0).toUpperCase() + cat.slice(1)}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="btn-primary w-full mt-1"
            disabled={loading || !title.trim()}
          >
            {loading ? 'Saving…' : 'Save template'}
          </button>
        </form>
      </div>
    </div>
  )
}
