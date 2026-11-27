
import test from 'node:test'
import assert from 'node:assert/strict'

import {
  createCarePlan,
  reviewCarePlan,
  validateInterventions,
  isPlanCurrent
} from '../src/utils/care.js'

const patient = {
  id: 'test-patient',
  name: 'Synthetic Patient',
  patient_code: 'TEST-001',
  assessment_id: null
}

function makePlan() {
  return createCarePlan({
    patient,
    interventionIds: ['INT-001', 'INT-002'],
    rationale: 'Synthetic workflow test'
  })
}

function review(plan, decision, approvedIds) {
  return reviewCarePlan({
    plan,
    patient,
    decision,
    approvedIds,
    notes: 'Synthetic review notes',
    reviewer: 'Test Clinician'
  })
}

test('creates a pending care plan', () => {
  const plan = makePlan()

  assert.equal(plan.status, 'Pending')
  assert.equal(plan.intervention_ids.length, 2)
})

test('rejects unknown intervention IDs', () => {
  assert.throws(
    () => validateInterventions(['INVALID']),
    /Unknown intervention/
  )
})

test('removes duplicate intervention IDs', () => {
  assert.deepEqual(
    validateInterventions(['INT-001', 'INT-001']),
    ['INT-001']
  )
})

test('approval creates one task per intervention', () => {
  const result = review(
    makePlan(),
    'Approved',
    ['INT-001', 'INT-002']
  )

  assert.equal(result.plan.status, 'Approved')
  assert.equal(result.tasks.length, 2)
  assert.equal(result.tasks[0].status, 'Pending')
})

test('rejection creates no follow-up tasks', () => {
  const result = review(
    makePlan(),
    'Rejected',
    []
  )

  assert.equal(result.plan.status, 'Rejected')
  assert.equal(result.tasks.length, 0)
})

test('modified plan creates only selected tasks', () => {
  const result = review(
    makePlan(),
    'Modified',
    ['INT-003']
  )

  assert.equal(result.tasks.length, 1)

  assert.equal(
    result.tasks[0].intervention_id,
    'INT-003'
  )
})

test('approval requires unchanged intervention set', () => {
  assert.throws(
    () => review(
      makePlan(),
      'Approved',
      ['INT-001']
    ),
    /Use Modified/
  )
})

test('prevents duplicate review of completed plan', () => {
  const result = review(
    makePlan(),
    'Approved',
    ['INT-001', 'INT-002']
  )

  assert.throws(
    () => review(
      result.plan,
      'Approved',
      ['INT-001', 'INT-002']
    ),
    /already been reviewed/
  )
})

test('detects outdated patient information', () => {
  const plan = makePlan()

  const updatedPatient = {
    ...patient,
    updated_at: '2026-11-27T12:00:00Z'
  }

  assert.equal(
    isPlanCurrent(plan, updatedPatient),
    false
  )
})

test('prevents review of outdated care plan', () => {
  const plan = makePlan()

  assert.throws(
    () => reviewCarePlan({
      plan,
      patient: {
        ...patient,
        assessment_id: 'new-assessment'
      },
      decision: 'Approved',
      approvedIds: ['INT-001', 'INT-002'],
      notes: 'Test review',
      reviewer: 'Test Clinician'
    }),
    /Patient information has changed/
  )
})

test('requires clinician review notes', () => {
  assert.throws(
    () => reviewCarePlan({
      plan: makePlan(),
      patient,
      decision: 'Rejected',
      notes: '',
      reviewer: 'Test Clinician'
    }),
    /Review notes are required/
  )
})
