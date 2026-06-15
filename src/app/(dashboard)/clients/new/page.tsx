'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'
import { Plus, Trash2 } from 'lucide-react'
import { ErrorBoundary } from '@/components/ui/ErrorBoundary'

type Tab = 'quick' | 'full'

interface GoalField {
  text: string
}

interface LimitationField {
  text: string
}

interface MedicalFlagField {
  condition: string
  note: string
}

const EQUIPMENT_OPTIONS = [
  'Free weights',
  'Machines',
  'Cables',
  'Resistance bands',
  'Bodyweight',
  'Cardio equipment',
]

const AGE_RANGE_OPTIONS = ['Under 40', '40s', '50s', '60s', '70s', '80+']
const FREQUENCY_OPTIONS = ['1x/week', '2x/week', '3x/week', 'As needed']
const FITNESS_LEVEL_OPTIONS = ['Beginner', 'Intermediate', 'Experienced']

export default function NewClientPage() {
  return (
    <ErrorBoundary>
      <NewClientForm />
    </ErrorBoundary>
  )
}

function NewClientForm() {
  const router = useRouter()
  const [tab, setTab] = useState<Tab>('quick')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Quick add fields
  const [quickName, setQuickName] = useState('')
  const [quickGoal, setQuickGoal] = useState('')
  const [quickLimitation, setQuickLimitation] = useState('')

  // Full profile fields
  const [fullName, setFullName] = useState('')
  const [ageRange, setAgeRange] = useState('')
  const [frequency, setFrequency] = useState('')
  const [fitnessLevel, setFitnessLevel] = useState('')
  const [goals, setGoals] = useState<GoalField[]>([{ text: '' }])
  const [equipmentPrefs, setEquipmentPrefs] = useState<string[]>([])
  const [likedExercisesInput, setLikedExercisesInput] = useState('')
  const [likedExercises, setLikedExercises] = useState<string[]>([])
  const [dislikedExercisesInput, setDislikedExercisesInput] = useState('')
  const [dislikedExercises, setDislikedExercises] = useState<string[]>([])
  const [limitations, setLimitations] = useState<LimitationField[]>([{ text: '' }])
  const [painNotes, setPainNotes] = useState('')
  const [medicalFlags, setMedicalFlags] = useState<MedicalFlagField[]>([{ condition: '', note: '' }])
  const [medications, setMedications] = useState('')
  const [emergencyName, setEmergencyName] = useState('')
  const [emergencyPhone, setEmergencyPhone] = useState('')
  const [parqOnFile, setParqOnFile] = useState(false)
  const [parqDate, setParqDate] = useState('')
  const [waiverOnFile, setWaiverOnFile] = useState(false)
  const [waiverDate, setWaiverDate] = useState('')
  const [trainerNotes, setTrainerNotes] = useState('')

  async function handleQuickAdd(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const body = {
      name: quickName,
      goals: quickGoal.trim() ? [{ text: quickGoal.trim(), primary: true }] : [],
      limitations: quickLimitation.trim() ? [{ text: quickLimitation.trim() }] : [],
    }

    try {
      const res = await fetch('/api/v1/clients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const json = await res.json()
      if (!res.ok) {
        setError(json.error ?? 'Failed to add client.')
        return
      }
      router.push(`/clients/${json.data.id}`)
    } catch {
      setError('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  async function handleFullSave(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const filteredGoals = goals
      .filter(g => g.text.trim())
      .map((g, i) => ({ text: g.text.trim(), primary: i === 0 }))

    const filteredLimitations = limitations
      .filter(l => l.text.trim())
      .map(l => ({ text: l.text.trim() }))

    const filteredFlags = medicalFlags
      .filter(f => f.condition.trim())
      .map(f => ({ condition: f.condition.trim(), note: f.note.trim() || undefined }))

    const body = {
      name: fullName,
      age_range: ageRange || undefined,
      training_frequency: frequency || undefined,
      fitness_level: fitnessLevel || undefined,
      goals: filteredGoals,
      equipment_preferences: equipmentPrefs,
      liked_exercises: likedExercises,
      disliked_exercises: dislikedExercises,
      limitations: filteredLimitations,
      pain_notes: painNotes.trim() || undefined,
      medical_flags: filteredFlags,
      medications: medications.trim() || undefined,
      emergency_contact_name: emergencyName.trim() || undefined,
      emergency_contact_phone: emergencyPhone.trim() || undefined,
      parq_on_file: parqOnFile,
      parq_date: parqOnFile && parqDate ? parqDate : undefined,
      waiver_on_file: waiverOnFile,
      waiver_date: waiverOnFile && waiverDate ? waiverDate : undefined,
      trainer_notes: trainerNotes.trim() || undefined,
    }

    try {
      const res = await fetch('/api/v1/clients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const json = await res.json()
      if (!res.ok) {
        setError(json.error ?? 'Failed to save client.')
        return
      }
      router.push(`/clients/${json.data.id}`)
    } catch {
      setError('Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  function addGoal() {
    if (goals.length < 5) setGoals([...goals, { text: '' }])
  }
  function removeGoal(i: number) {
    setGoals(goals.filter((_, idx) => idx !== i))
  }
  function updateGoal(i: number, text: string) {
    setGoals(goals.map((g, idx) => idx === i ? { text } : g))
  }

  function addLimitation() {
    setLimitations([...limitations, { text: '' }])
  }
  function removeLimitation(i: number) {
    setLimitations(limitations.filter((_, idx) => idx !== i))
  }
  function updateLimitation(i: number, text: string) {
    setLimitations(limitations.map((l, idx) => idx === i ? { text } : l))
  }

  function addMedicalFlag() {
    setMedicalFlags([...medicalFlags, { condition: '', note: '' }])
  }
  function removeMedicalFlag(i: number) {
    setMedicalFlags(medicalFlags.filter((_, idx) => idx !== i))
  }
  function updateMedicalFlag(i: number, field: 'condition' | 'note', value: string) {
    setMedicalFlags(medicalFlags.map((f, idx) => idx === i ? { ...f, [field]: value } : f))
  }

  function toggleEquipment(option: string) {
    setEquipmentPrefs(prev =>
      prev.includes(option) ? prev.filter(e => e !== option) : [...prev, option]
    )
  }

  function addTag(
    input: string,
    list: string[],
    setList: (v: string[]) => void,
    setInput: (v: string) => void
  ) {
    const trimmed = input.trim()
    if (trimmed && !list.includes(trimmed)) {
      setList([...list, trimmed])
    }
    setInput('')
  }

  function removeTag(tag: string, list: string[], setList: (v: string[]) => void) {
    setList(list.filter(t => t !== tag))
  }

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <h1 className="font-serif text-3xl font-semibold text-text-primary">Add Client</h1>
      </div>

      {/* Tab toggle */}
      <div className="flex border border-border-subtle rounded-lg p-1 bg-bg-secondary mb-8 gap-1">
        <button
          type="button"
          onClick={() => setTab('quick')}
          className={cn(
            'flex-1 rounded-md py-2 px-4 font-sans text-sm font-medium transition-colors min-h-[var(--touch-target-min)]',
            tab === 'quick'
              ? 'bg-bg-primary text-text-primary shadow-sm'
              : 'text-text-secondary hover:text-text-primary'
          )}
        >
          Quick add
        </button>
        <button
          type="button"
          onClick={() => setTab('full')}
          className={cn(
            'flex-1 rounded-md py-2 px-4 font-sans text-sm font-medium transition-colors min-h-[var(--touch-target-min)]',
            tab === 'full'
              ? 'bg-bg-primary text-text-primary shadow-sm'
              : 'text-text-secondary hover:text-text-primary'
          )}
        >
          Full profile
        </button>
      </div>

      {/* Quick add mode */}
      {tab === 'quick' && (
        <form onSubmit={handleQuickAdd} className="flex flex-col gap-5">
          <div>
            <label className="input-label" htmlFor="quick-name">Client name <span className="text-status-error">*</span></label>
            <input
              id="quick-name"
              type="text"
              value={quickName}
              onChange={e => setQuickName(e.target.value)}
              className="input"
              placeholder="Full name"
              required
              autoFocus
            />
          </div>

          <div>
            <label className="input-label" htmlFor="quick-goal">Primary goal</label>
            <input
              id="quick-goal"
              type="text"
              value={quickGoal}
              onChange={e => setQuickGoal(e.target.value)}
              className="input"
              placeholder="e.g. Feel stronger walking stairs"
            />
          </div>

          <div>
            <label className="input-label" htmlFor="quick-limitation">Key limitation</label>
            <input
              id="quick-limitation"
              type="text"
              value={quickLimitation}
              onChange={e => setQuickLimitation(e.target.value)}
              className="input"
              placeholder="e.g. Right shoulder, avoid overhead"
            />
          </div>

          {error && (
            <p className="font-sans text-sm text-status-error">{error}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className={cn('btn-primary w-full', loading && 'opacity-60 cursor-not-allowed')}
          >
            {loading ? 'Adding client...' : 'Add client'}
          </button>
        </form>
      )}

      {/* Full profile mode */}
      {tab === 'full' && (
        <form onSubmit={handleFullSave} className="flex flex-col gap-8">

          {/* Basic info */}
          <section className="flex flex-col gap-4">
            <h2 className="font-sans text-xs font-semibold uppercase tracking-wider text-text-secondary">Basic info</h2>

            <div>
              <label className="input-label" htmlFor="full-name">Client name <span className="text-status-error">*</span></label>
              <input
                id="full-name"
                type="text"
                value={fullName}
                onChange={e => setFullName(e.target.value)}
                className="input"
                placeholder="Full name"
                required
                autoFocus
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="input-label" htmlFor="age-range">Age range</label>
                <select
                  id="age-range"
                  value={ageRange}
                  onChange={e => setAgeRange(e.target.value)}
                  className="input"
                >
                  <option value="">Select...</option>
                  {AGE_RANGE_OPTIONS.map(o => (
                    <option key={o} value={o}>{o}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="input-label" htmlFor="frequency">Training frequency</label>
                <select
                  id="frequency"
                  value={frequency}
                  onChange={e => setFrequency(e.target.value)}
                  className="input"
                >
                  <option value="">Select...</option>
                  {FREQUENCY_OPTIONS.map(o => (
                    <option key={o} value={o}>{o}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="input-label" htmlFor="fitness-level">Fitness level</label>
                <select
                  id="fitness-level"
                  value={fitnessLevel}
                  onChange={e => setFitnessLevel(e.target.value)}
                  className="input"
                >
                  <option value="">Select...</option>
                  {FITNESS_LEVEL_OPTIONS.map(o => (
                    <option key={o} value={o}>{o}</option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          {/* Goals */}
          <section className="flex flex-col gap-4">
            <h2 className="font-sans text-xs font-semibold uppercase tracking-wider text-text-secondary">Goals</h2>
            {goals.map((goal, i) => (
              <div key={i} className="flex items-center gap-2">
                {i === 0 && (
                  <span className="font-sans text-xs font-medium text-accent-complete bg-accent-complete-bg px-2 py-0.5 rounded whitespace-nowrap">Primary</span>
                )}
                <input
                  type="text"
                  value={goal.text}
                  onChange={e => updateGoal(i, e.target.value)}
                  className={cn('input flex-1', i !== 0 && 'ml-[calc(theme(spacing.2)+4.25rem)]')}
                  placeholder={i === 0 ? 'e.g. Feel stronger walking stairs' : 'Add another goal'}
                />
                {goals.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeGoal(i)}
                    className="p-2 text-text-tertiary hover:text-status-error transition-colors min-h-[var(--touch-target-min)] min-w-[var(--touch-target-min)] flex items-center justify-center"
                    aria-label="Remove goal"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
            ))}
            {goals.length < 5 && (
              <button
                type="button"
                onClick={addGoal}
                className="btn-ghost flex items-center gap-2 self-start"
              >
                <Plus size={16} />
                Add goal
              </button>
            )}
          </section>

          {/* Preferences */}
          <section className="flex flex-col gap-4">
            <h2 className="font-sans text-xs font-semibold uppercase tracking-wider text-text-secondary">Preferences</h2>

            <div>
              <label className="input-label">Equipment preferences</label>
              <div className="flex flex-wrap gap-2 mt-1">
                {EQUIPMENT_OPTIONS.map(opt => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => toggleEquipment(opt)}
                    className={cn(
                      'px-3 py-1.5 rounded-full font-sans text-sm border transition-colors min-h-[var(--touch-target-min)]',
                      equipmentPrefs.includes(opt)
                        ? 'bg-text-primary text-bg-primary border-text-primary'
                        : 'bg-bg-primary text-text-secondary border-border-subtle hover:border-text-secondary'
                    )}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="input-label" htmlFor="liked-input">Exercises they like</label>
              <div className="flex gap-2">
                <input
                  id="liked-input"
                  type="text"
                  value={likedExercisesInput}
                  onChange={e => setLikedExercisesInput(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      addTag(likedExercisesInput, likedExercises, setLikedExercises, setLikedExercisesInput)
                    }
                  }}
                  className="input flex-1"
                  placeholder="Type and press Enter"
                />
                <button
                  type="button"
                  onClick={() => addTag(likedExercisesInput, likedExercises, setLikedExercises, setLikedExercisesInput)}
                  className="btn-ghost"
                >
                  Add
                </button>
              </div>
              {likedExercises.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {likedExercises.map(tag => (
                    <span key={tag} className="flex items-center gap-1 px-3 py-1 rounded-full bg-bg-secondary text-text-secondary font-sans text-sm border border-border-subtle">
                      {tag}
                      <button
                        type="button"
                        onClick={() => removeTag(tag, likedExercises, setLikedExercises)}
                        className="ml-1 text-text-tertiary hover:text-status-error"
                        aria-label={`Remove ${tag}`}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="input-label" htmlFor="disliked-input">Exercises to avoid</label>
              <div className="flex gap-2">
                <input
                  id="disliked-input"
                  type="text"
                  value={dislikedExercisesInput}
                  onChange={e => setDislikedExercisesInput(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      addTag(dislikedExercisesInput, dislikedExercises, setDislikedExercises, setDislikedExercisesInput)
                    }
                  }}
                  className="input flex-1"
                  placeholder="Type and press Enter"
                />
                <button
                  type="button"
                  onClick={() => addTag(dislikedExercisesInput, dislikedExercises, setDislikedExercises, setDislikedExercisesInput)}
                  className="btn-ghost"
                >
                  Add
                </button>
              </div>
              {dislikedExercises.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {dislikedExercises.map(tag => (
                    <span key={tag} className="flex items-center gap-1 px-3 py-1 rounded-full bg-status-error/10 text-status-error font-sans text-sm border border-status-error/20">
                      {tag}
                      <button
                        type="button"
                        onClick={() => removeTag(tag, dislikedExercises, setDislikedExercises)}
                        className="ml-1 hover:opacity-70"
                        aria-label={`Remove ${tag}`}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* Health and safety */}
          <section className="flex flex-col gap-4 p-4 rounded-lg bg-status-warning/5 border border-status-warning/20">
            <h2 className="font-sans text-xs font-semibold uppercase tracking-wider text-text-secondary">Health &amp; safety</h2>

            <div>
              <label className="input-label">Injuries and limitations</label>
              {limitations.map((lim, i) => (
                <div key={i} className="flex items-center gap-2 mb-2">
                  <input
                    type="text"
                    value={lim.text}
                    onChange={e => updateLimitation(i, e.target.value)}
                    className="input flex-1"
                    placeholder="e.g. Right shoulder, avoid overhead"
                  />
                  {limitations.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeLimitation(i)}
                      className="p-2 text-text-tertiary hover:text-status-error transition-colors min-h-[var(--touch-target-min)] min-w-[var(--touch-target-min)] flex items-center justify-center"
                      aria-label="Remove limitation"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={addLimitation}
                className="btn-ghost flex items-center gap-2 self-start"
              >
                <Plus size={16} />
                Add limitation
              </button>
            </div>

            <div>
              <label className="input-label" htmlFor="pain-notes">Pain notes</label>
              <textarea
                id="pain-notes"
                value={painNotes}
                onChange={e => setPainNotes(e.target.value)}
                className="input min-h-[80px] resize-y"
                placeholder="Any pain patterns or notes..."
              />
            </div>

            <div>
              <label className="input-label">Medical flags</label>
              {medicalFlags.map((flag, i) => (
                <div key={i} className="flex items-start gap-2 mb-2">
                  <input
                    type="text"
                    value={flag.condition}
                    onChange={e => updateMedicalFlag(i, 'condition', e.target.value)}
                    className="input flex-1"
                    placeholder="Condition"
                  />
                  <input
                    type="text"
                    value={flag.note}
                    onChange={e => updateMedicalFlag(i, 'note', e.target.value)}
                    className="input flex-1"
                    placeholder="Brief note (optional)"
                  />
                  {medicalFlags.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeMedicalFlag(i)}
                      className="p-2 text-text-tertiary hover:text-status-error transition-colors min-h-[var(--touch-target-min)] min-w-[var(--touch-target-min)] flex items-center justify-center"
                      aria-label="Remove medical flag"
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              ))}
              <button
                type="button"
                onClick={addMedicalFlag}
                className="btn-ghost flex items-center gap-2 self-start"
              >
                <Plus size={16} />
                Add medical flag
              </button>
            </div>

            <div>
              <label className="input-label" htmlFor="medications">Current medications</label>
              <textarea
                id="medications"
                value={medications}
                onChange={e => setMedications(e.target.value)}
                className="input min-h-[80px] resize-y"
                placeholder="Used to help AI avoid contraindicated suggestions"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="input-label" htmlFor="emergency-name">Emergency contact name</label>
                <input
                  id="emergency-name"
                  type="text"
                  value={emergencyName}
                  onChange={e => setEmergencyName(e.target.value)}
                  className="input"
                  placeholder="Full name"
                />
              </div>
              <div>
                <label className="input-label" htmlFor="emergency-phone">Emergency contact phone</label>
                <input
                  id="emergency-phone"
                  type="tel"
                  value={emergencyPhone}
                  onChange={e => setEmergencyPhone(e.target.value)}
                  className="input"
                  placeholder="Phone number"
                />
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <div>
                <label className="flex items-center gap-3 cursor-pointer min-h-[var(--touch-target-min)]">
                  <input
                    type="checkbox"
                    checked={parqOnFile}
                    onChange={e => setParqOnFile(e.target.checked)}
                    className="w-4 h-4 rounded border-border-subtle"
                  />
                  <span className="font-sans text-sm text-text-primary">PAR-Q on file</span>
                </label>
                {parqOnFile && (
                  <div className="mt-2 ml-7">
                    <label className="input-label" htmlFor="parq-date">PAR-Q date</label>
                    <input
                      id="parq-date"
                      type="date"
                      value={parqDate}
                      onChange={e => setParqDate(e.target.value)}
                      className="input"
                    />
                  </div>
                )}
              </div>

              <div>
                <label className="flex items-center gap-3 cursor-pointer min-h-[var(--touch-target-min)]">
                  <input
                    type="checkbox"
                    checked={waiverOnFile}
                    onChange={e => setWaiverOnFile(e.target.checked)}
                    className="w-4 h-4 rounded border-border-subtle"
                  />
                  <span className="font-sans text-sm text-text-primary">Liability waiver on file</span>
                </label>
                {waiverOnFile && (
                  <div className="mt-2 ml-7">
                    <label className="input-label" htmlFor="waiver-date">Waiver date</label>
                    <input
                      id="waiver-date"
                      type="date"
                      value={waiverDate}
                      onChange={e => setWaiverDate(e.target.value)}
                      className="input"
                    />
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Trainer notes */}
          <section className="flex flex-col gap-4">
            <h2 className="font-sans text-xs font-semibold uppercase tracking-wider text-text-secondary">Trainer notes</h2>
            <div>
              <textarea
                id="trainer-notes"
                value={trainerNotes}
                onChange={e => setTrainerNotes(e.target.value)}
                className="input min-h-[100px] resize-y"
                placeholder="Private notes — never shown to client"
              />
            </div>
          </section>

          {error && (
            <p className="font-sans text-sm text-status-error">{error}</p>
          )}

          <div className="flex gap-3 pb-8">
            <button
              type="button"
              onClick={() => router.back()}
              className="btn-ghost"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className={cn('btn-primary flex-1', loading && 'opacity-60 cursor-not-allowed')}
            >
              {loading ? 'Saving...' : 'Save client'}
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
