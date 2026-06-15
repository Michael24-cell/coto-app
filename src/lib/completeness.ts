import type { ClientRow } from '@/types/app.types'

export function calculateCompleteness(
  client: Partial<ClientRow>
): 'minimal' | 'standard' | 'full' {
  const goals = client.goals ?? []
  const limitations = client.limitations ?? []
  const medicalFlags = client.medical_flags ?? []
  const equipmentPrefs = client.equipment_preferences ?? []

  const hasName = Boolean(client.name)
  const hasGoals = goals.length > 0
  const hasLimitations = limitations.length > 0
  const hasEmergencyContact = Boolean(client.emergency_contact_name)
  const hasEquipmentPrefs = equipmentPrefs.length > 0
  const hasTrainerNotes = Boolean(client.trainer_notes)
  const hasMedicalInfo = medicalFlags.length > 0 || Boolean(client.medications)

  if (!hasName) return 'minimal'

  const standardFields = [hasGoals, hasLimitations, hasEmergencyContact]
  const standardScore = standardFields.filter(Boolean).length

  if (standardScore < 2) return 'minimal'

  const fullFields = [hasEquipmentPrefs, hasTrainerNotes, hasMedicalInfo]
  const fullScore = fullFields.filter(Boolean).length

  if (standardScore === 3 && fullScore >= 1) return 'full'
  if (standardScore >= 2) return 'standard'

  return 'minimal'
}
