const API_URL =
  import.meta.env.VITE_API_URL ||
  'http://localhost:5000/api/v1'

export const RISK_API_ENABLED =
  import.meta.env.VITE_RISK_API_ENABLED === 'true'

export async function requestRiskAssessment(
  encounterId,
  accessToken
) {
  if (!RISK_API_ENABLED) {
    throw new Error(
      'Machine Learning service is not configured yet.'
    )
  }

  if (!encounterId) {
    throw new Error(
      'A registered hospital encounter is required.'
    )
  }

  if (!accessToken) {
    throw new Error(
      'Authentication is required.'
    )
  }

  const response = await fetch(
    `${API_URL}/encounters/${encodeURIComponent(encounterId)}/assessments`,
    {
      method: 'POST',

      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`
      },

      body: JSON.stringify({}),

      signal: AbortSignal.timeout(15000)
    }
  )

  const data = await response.json()

  if (!response.ok) {
    throw new Error(
      data.message || 'Risk assessment failed.'
    )
  }

  return data
}