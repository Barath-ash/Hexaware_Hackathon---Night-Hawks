
import { supabase } from './supabase'

export const RISK_API_ENABLED = true

export async function requestRiskAssessment(encounterId) {

  if (!encounterId) {
    throw new Error('Encounter ID is required')
  }

  const {
    data: { session },
    error: sessionError
  } = await supabase.auth.getSession()

  if (sessionError || !session) {
    throw new Error(
      'Your session has expired. Please log in again.'
    )
  }

  const { data, error } =
    await supabase.functions.invoke(
      'predict-risk',
      {
        body: {
          encounter_id: encounterId
        },

        headers: {
          Authorization:
            `Bearer ${session.access_token}`
        }
      }
    )

  if (error) {
    let message = error.message

    if (error.context instanceof Response) {
      try {
        const body = await error.context.json()

        message = body.error || message
      } catch {
        // Keep original error message
      }
    }

    throw new Error(message)
  }

  if (!data?.success) {
    throw new Error(
      data?.error || 'Risk prediction failed'
    )
  }

  return data
}

export async function reviewRiskAssessment(
  assessmentId,
  notes
) {

  const { data, error } = await supabase.rpc(
    'review_risk_assessment',
    {
      p_assessment_id: assessmentId,
      p_notes: notes
    }
  )

  if (error) {
    throw new Error(error.message)
  }

  return data
}
