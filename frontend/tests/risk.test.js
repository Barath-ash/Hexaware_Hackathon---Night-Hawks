import test from 'node:test'
import assert from 'node:assert/strict'

import {
  sortByRisk,
  formatRiskScore,
  hasAssessment,
  getRiskSummary
} from '../src/utils/risk.js'

// Artificial test fixtures.
// These are not actual ML predictions.

const patients = [
  {
    id: 'test-1',
    risk_score: 0.12,
    risk_level: 'Low'
  },
  {
    id: 'test-2',
    risk_score: null,
    risk_level: 'Not Assessed'
  },
  {
    id: 'test-3',
    risk_score: 0.82,
    risk_level: 'High'
  },
  {
    id: 'test-4',
    risk_score: 0.43,
    risk_level: 'Medium'
  }
]

test('sorts patients by descending risk', () => {
  const result = sortByRisk(patients)

  assert.deepEqual(
    result.map(p => p.id),
    ['test-3', 'test-4', 'test-1', 'test-2']
  )
})

test('does not mutate original patient array', () => {
  sortByRisk(patients)

  assert.equal(patients[0].id, 'test-1')
})

test('formats valid risk probability', () => {
  assert.equal(formatRiskScore(0.82), '82.0%')
})

test('handles missing probability', () => {
  assert.equal(
    formatRiskScore(null),
    'Not Assessed'
  )
})

test('rejects invalid probabilities', () => {
  assert.equal(
    hasAssessment({ risk_score: 1.5 }),
    false
  )

  assert.equal(
    hasAssessment({ risk_score: -0.2 }),
    false
  )

  assert.equal(
    hasAssessment({ risk_score: NaN }),
    false
  )
})

test('accepts zero as a valid probability', () => {
  assert.equal(
    hasAssessment({ risk_score: 0 }),
    true
  )
})

test('calculates risk summary correctly', () => {
  assert.deepEqual(
    getRiskSummary(patients),
    {
      total: 4,
      assessed: 3,
      high: 1,
      medium: 1,
      low: 1,
      notAssessed: 1
    }
  )
})