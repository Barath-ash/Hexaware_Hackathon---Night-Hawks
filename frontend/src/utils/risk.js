export const riskColors = {
  High: '#DC2626',
  Medium: '#D97706',
  Low: '#16A34A',
  'Not Assessed': '#94A3B8'
}

export function hasAssessment(patient) {
  return (
    typeof patient.risk_score === 'number' &&
    Number.isFinite(patient.risk_score) &&
    patient.risk_score >= 0 &&
    patient.risk_score <= 1
  )
}

export function formatRiskScore(score) {
  if (
    typeof score !== 'number' ||
    !Number.isFinite(score) ||
    score < 0 ||
    score > 1
  ) {
    return 'Not Assessed'
  }

  return `${(score * 100).toFixed(1)}%`
}

export function sortByRisk(patients) {
  return [...patients].sort((a, b) => {
    const scoreA = hasAssessment(a)
      ? a.risk_score : -1

    const scoreB = hasAssessment(b)
      ? b.risk_score : -1

    return scoreB - scoreA
  })
}

export function getRiskSummary(patients) {
  return {
    total: patients.length,

    assessed: patients.filter(
      hasAssessment
    ).length,

    high: patients.filter(
      p => hasAssessment(p) &&
        p.risk_level === 'High'
    ).length,

    medium: patients.filter(
      p => hasAssessment(p) &&
        p.risk_level === 'Medium'
    ).length,

    low: patients.filter(
      p => hasAssessment(p) &&
        p.risk_level === 'Low'
    ).length,

    notAssessed: patients.filter(
      p => !hasAssessment(p)
    ).length
  }
}