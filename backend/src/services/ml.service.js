
import { env } from '../config/env.js'

export async function checkMLService() {
  try {
    const response = await fetch(
      `${env.ML_SERVICE_URL}/health`,
      {
        signal: AbortSignal.timeout(3000)
      }
    )

    if (!response.ok) {
      throw new Error('ML service unavailable')
    }

    const data = await response.json()

    return {
      status: 'online',
      modelReady: data.model_ready === true
    }
  } catch {
    return {
      status: 'offline',
      modelReady: false
    }
  }
}
