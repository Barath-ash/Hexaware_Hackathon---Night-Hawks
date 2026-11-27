
import {
  emptyInstructions,
  dischargeLanguages
} from '../data/discharge.js'

export function getPatientVersion(patient) {
  return (
    patient.updated_at ||
    patient.created_at ||
    'initial'
  )
}

export function getDischargeContextKey(patient, tasks) {
  return JSON.stringify({
    patientVersion: getPatientVersion(patient),
    assessmentId: patient.assessment_id || null,

    tasks: [...tasks]
      .sort((a, b) => a.id.localeCompare(b.id))
      .map(task => ({
        id: task.id,
        status: task.status,
        assigned_to: task.assigned_to,
        scheduled_at: task.scheduled_at,
        due_at: task.due_at,
        updated_at: task.updated_at || null
      }))
  })
}

export function isDischargeCurrent(
  document,
  patient,
  tasks
) {
  if (!patient) return false

  return (
    document.context_key ===
    getDischargeContextKey(patient, tasks)
  )
}

export function validateInstructions(instructions) {
  const cleaned = {}

  for (const key of Object.keys(emptyInstructions)) {
    const value = instructions[key]

    if (
      typeof value !== 'string' ||
      !value.trim()
    ) {
      throw new Error(
        'Complete all discharge instruction sections.'
      )
    }

    if (value.length > 4000) {
      throw new Error(
        'Each instruction section must be under 4000 characters.'
      )
    }

    cleaned[key] = value.trim()
  }

  return cleaned
}

export function createDischargeDraft({
  patient,
  tasks,
  language,
  instructions
}) {
  if (!Object.hasOwn(dischargeLanguages, language)) {
    throw new Error('Unsupported language.')
  }

  const content = validateInstructions(instructions)

  return {
    id: crypto.randomUUID(),

    patient_id: patient.id,

    patient_snapshot: {
      name: patient.name,
      patient_code: patient.patient_code,
      department: patient.department,
      discharge_date: patient.discharge_date
    },

    context_key: getDischargeContextKey(
      patient,
      tasks
    ),

    follow_ups: tasks.map(task => ({
      id: task.id,
      intervention_id: task.intervention_id,
      status: task.status,
      scheduled_at: task.scheduled_at,
      due_at: task.due_at
    })),

    language,
    instructions: content,
    source: 'Manual',
    status: 'Draft',

    created_at: new Date().toISOString(),
    submitted_at: null,
    reviewed_at: null,
    reviewed_by: null,
    review_notes: null
  }
}
