
import { createClient } from 'npm:@supabase/supabase-js@2'

import model from './model.json' with {
  type: 'json'
}

import {
  prepareInput,
  predictRisk
} from './predictor.js'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',

  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type',

  'Access-Control-Allow-Methods':
    'POST, OPTIONS'
}

function response(data: unknown, status = 200) {
  return new Response(
    JSON.stringify(data),
    {
      status,
      headers: {
        ...corsHeaders,
        'Content-Type': 'application/json'
      }
    }
  )
}

Deno.serve(async (request: Request) => {

  // Handle browser CORS requests.

  if (request.method === 'OPTIONS') {
    return new Response('ok', {
      headers: corsHeaders
    })
  }

  if (request.method !== 'POST') {
    return response({
      error: 'Method not allowed'
    }, 405)
  }

  try {

    // ==========================================
    // AUTHENTICATION
    // ==========================================

    const authorization =
      request.headers.get('Authorization')

    if (!authorization?.startsWith('Bearer ')) {
      return response({
        error: 'Authentication required'
      }, 401)
    }

    const supabaseUrl =
      Deno.env.get('SUPABASE_URL')

    const anonKey =
      Deno.env.get('SUPABASE_ANON_KEY')

    const serviceKey =
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')

    if (!supabaseUrl || !anonKey || !serviceKey) {
      throw new Error(
        'Server configuration is missing'
      )
    }

    const userClient = createClient(
      supabaseUrl,
      anonKey,
      {
        global: {
          headers: {
            Authorization: authorization
          }
        },
        auth: {
          persistSession: false,
          autoRefreshToken: false
        }
      }
    )

    const token = authorization.slice(7)

    const {
      data: { user },
      error: authError
    } = await userClient.auth.getUser(token)

    if (authError || !user) {
      return response({
        error: 'Invalid or expired session'
      }, 401)
    }

    // ==========================================
    // STAFF ROLE VALIDATION
    // ==========================================

    const {
      data: profile,
      error: profileError
    } = await userClient
      .from('profiles')
      .select('id, role')
      .eq('id', user.id)
      .single()

    if (
      profileError ||
      !profile ||
      !['coordinator', 'clinician']
        .includes(profile.role)
    ) {
      return response({
        error: 'Unauthorized staff account'
      }, 403)
    }

    // ==========================================
    // VALIDATE ENCOUNTER ID
    // ==========================================

    const { encounter_id } =
      await request.json()

    if (
      typeof encounter_id !== 'string' ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
        .test(encounter_id)
    ) {
      return response({
        error: 'Valid encounter ID is required'
      }, 400)
    }

    // ==========================================
    // FETCH PATIENT CLINICAL DATA
    // ==========================================

    const {
      data: encounter,
      error: encounterError
    } = await userClient
      .from('encounters')
      .select(`
        *,
        patients (
          id,
          age_group,
          gender,
          updated_at
        )
      `)
      .eq('id', encounter_id)
      .single()

    if (encounterError || !encounter) {
      return response({
        error: 'Encounter not found or inaccessible'
      }, 404)
    }

    const patient = encounter.patients

    if (!patient) {
      return response({
        error: 'Patient record not found'
      }, 404)
    }

    // ==========================================
    // GENERATE ACTUAL ML PREDICTION
    // ==========================================

    const input = prepareInput(
      patient,
      encounter
    )

    const prediction = predictRisk(
      input,
      model
    )

    // ==========================================
    // SERVER-SIDE DATABASE CLIENT
    // ==========================================

    const adminClient = createClient(
      supabaseUrl,
      serviceKey,
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false
        }
      }
    )

    // ==========================================
    // SAVE PREDICTION IN SUPABASE
    // ==========================================

    const {
      data: assessmentId,
      error: saveError
    } = await adminClient.rpc(
      'save_risk_assessment',
      {
        p_actor_id: user.id,

        p_encounter_id: encounter_id,

        p_score: prediction.risk_score,

        p_level: prediction.risk_level,

        p_drivers: prediction.risk_drivers,

        p_input: input,

        p_model_version:
          prediction.model_version,

        p_patient_version:
          patient.updated_at,

        p_encounter_version:
          encounter.updated_at
      }
    )

    if (saveError) {
      console.error(
        'Assessment persistence failed:',
        saveError.message
      )

      return response({
        error: 'Unable to save assessment. Check server logs.'
      }, 409)
    }

    // ==========================================
    // RETURN PREDICTION TO FRONTEND
    // ==========================================

    return response({
      success: true,

      assessment_id: assessmentId,

      encounter_id,

      ...prediction,

      review_status: 'Pending'
    })

  } catch (error) {

    console.error(
      'Prediction failed:',
      error instanceof Error
        ? error.message
        : String(error)
    )

    return response({
      error: 'Unable to generate risk assessment'
    }, 500)
  }
})
  