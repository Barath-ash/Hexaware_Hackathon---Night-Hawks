
import {
  interventionCatalog
} from '../data/interventions.js'

export function validateInterventions(ids) {
  if (!Array.isArray(ids)) {
    throw new Error('Invalid intervention selection.')
  }

  const uniqueIds = [...new Set(ids)]

  const validIds = interventionCatalog.map(
    item => item.id
  )

  if (uniqueIds.some(id => !validIds.includes(id))) {
    throw new Error('Unknown intervention selected.')
  }

  return uniqueIds
}

export function createCarePlan({
  patient,
  interventionIds,
  rationale,
  source = 'Manual'
}) {
  const ids = validateInterventions(interventionIds)

  if (!ids.length) {
    throw new Error(
      'Select at least one intervention.'
    )
  }

  if (!rationale?.trim()) {
    throw new Error(
      'A care plan rationale is required.'
    )
  }

  return {
    id: crypto.randomUUID(),
    patient_id: patient.id,
    patient_name: patient.name,
    patient_code: patient.patient_code,

    assessment_id: patient.assessment_id || null,

    patient_version:
      patient.updated_at ||
      patient.created_at ||
      'initial',

    intervention_ids: ids,
    rationale: rationale.trim(),
    source,
    status: 'Pending',

    created_at: new Date().toISOString()
  }
}

export function isPlanCurrent(plan, patient) {
  if (!patient) return false

  const patientVersion =
    patient.updated_at ||
    patient.created_at ||
    'initial'

  return (
    plan.patient_version === patientVersion &&
    plan.assessment_id ===
      (patient.assessment_id || null)
  )
}

export function reviewCarePlan({
  plan,
  patient,
  decision,
  approvedIds = [],
  notes,
  reviewer
}) {
  if (plan.status !== 'Pending') {
    throw new Error(
      'This care plan has already been reviewed.'
    )
  }

  if (!isPlanCurrent(plan, patient)) {
    throw new Error(
      'Patient information has changed. Create a new care plan.'
    )
  }

  if (!['Approved', 'Modified', 'Rejected']
    .includes(decision)) {
    throw new Error('Invalid review decision.')
  }

  if (!notes?.trim()) {
    throw new Error('Review notes are required.')
  }

  if (!reviewer?.trim()) {
    throw new Error('Reviewer is required.')
  }

  const selected = decision === 'Rejected'
    ? []
    : validateInterventions(approvedIds)

  if (decision !== 'Rejected' && !selected.length) {
    throw new Error(
      'Approve at least one intervention.'
    )
  }

  if (decision === 'Approved') {
    const unchanged =
      selected.length === plan.intervention_ids.length &&
      selected.every(
        id => plan.intervention_ids.includes(id)
      )

    if (!unchanged) {
      throw new Error(
        'Use Modified when changing the proposed plan.'
      )
    }
  }

  const timestamp = new Date().toISOString()

  const review = {
    id: crypto.randomUUID(),
    plan_id: plan.id,
    patient_id: plan.patient_id,
    assessment_id: plan.assessment_id,

    reviewer: reviewer.trim(),
    decision,
    notes: notes.trim(),

    original_intervention_ids: [
      ...plan.intervention_ids
    ],

    approved_intervention_ids: selected,

    reviewed_at: timestamp,

    environment: 'Frontend Demo'
  }

  const tasks = selected.map(interventionId => ({
    id: crypto.randomUUID(),

    plan_id: plan.id,
    review_id: review.id,
    patient_id: plan.patient_id,

    patient_name: plan.patient_name,
    patient_code: plan.patient_code,

    intervention_id: interventionId,

    status: 'Pending',
    assigned_to: null,
    due_at: null,
    scheduled_at: null,
    completed_at: null,

    notes: '',
    created_at: timestamp
  }))

  return {
    plan: {
      ...plan,
      status: decision,
      reviewed_at: timestamp
    },
    review,
    tasks
  }
}
