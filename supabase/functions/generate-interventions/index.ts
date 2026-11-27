
import { createClient } from 'npm:@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
}

function respond(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      ...corsHeaders,
      'Content-Type': 'application/json'
    }
  })
}

const catalog = [
  {
    id: 'INT-001',
    name: 'Follow-up Call'
  },
  {
    id: 'INT-002',
    name: 'Medication Review'
  },
  {
    id: 'INT-003',
    name: 'Home Visit Assessment'
  },
  {
    id: 'INT-004',
    name: 'Appointment Scheduling'
  },
  {
    id: 'INT-005',
    name: 'Patient Education'
  },
  {
    id: 'INT-006',
    name: 'Care Coordination Review'
  }
]

Deno.serve(async (req: Request) => {

  if (req.method === 'OPTIONS') {
    return new Response('ok', {
      headers: corsHeaders
    })
  }

  if (req.method !== 'POST') {
    return respond({
      error: 'Method not allowed'
    }, 405)
  }

  try {

    const authorization =
      req.headers.get('Authorization')

    if (!authorization?.startsWith('Bearer ')) {
      return respond({
        error: 'Authentication required'
      }, 401)
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      {
        global: {
          headers: {
            Authorization: authorization
          }
        },
        auth: {
          persistSession: false
        }
      }
    )

    const {
      data: { user },
      error: authError
    } = await supabase.auth.getUser(
      authorization.slice(7)
    )

    if (authError || !user) {
      return respond({
        error: 'Invalid session'
      }, 401)
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    if (profile?.role !== 'coordinator') {
      return respond({
        error: 'Coordinator access required'
      }, 403)
    }

    const {
      encounter_id,
      mode = 'interventions',
      language = 'English'
    } = await req.json()

    if (
      !encounter_id ||
      !['interventions', 'discharge'].includes(mode) ||
      !['English', 'Tamil'].includes(language)
    ) {
      return respond({
        error: 'Invalid request'
      }, 400)
    }

    const { data: encounter } = await supabase
      .from('encounters')
      .select(`
        *,
        patients (
          age_group,
          gender,
          updated_at
        )
      `)
      .eq('id', encounter_id)
      .single()

    if (!encounter) {
      return respond({
        error: 'Encounter not found'
      }, 404)
    }

    const { data: assessment } = await supabase
      .from('risk_assessments')
      .select('*')
      .eq('encounter_id', encounter_id)
      .order('created_at', {
        ascending: false
      })
      .order('id', {
        ascending: false
      })
      .limit(1)
      .maybeSingle()

    if (
      !assessment ||
      assessment.patient_version !==
        encounter.patients.updated_at ||
      assessment.encounter_version !==
        encounter.updated_at
    ) {
      return respond({
        error: 'Generate a current risk assessment first'
      }, 400)
    }

    // Synthetic demonstration data only.
    // Do not send patient names or identifiers.

    const clinicalContext = {
      age_group: encounter.patients.age_group,
      gender: encounter.patients.gender,
      hospital_stay: encounter.time_in_hospital,
      prior_admissions: encounter.number_inpatient,
      emergency_visits: encounter.number_emergency,
      medication_count: encounter.num_medications,
      diagnosis_count: encounter.number_diagnoses,
      risk_score: assessment.risk_score,
      risk_level: assessment.risk_level,
      risk_drivers: assessment.risk_drivers
    }

    const apiKey =
      Deno.env.get('AIzaSyCC1qGMqlpwmbFMhNZKkT54GNQ1KVeqMK4')

    const model =
      Deno.env.get('Gemini 3.8 Flash') ||
      'gemini-2.5-flash'

    if (!apiKey) {
      return respond({
        error: 'Gemini API key is not configured'
      }, 503) 
    }

    const task = mode === 'interventions'
      ? `
Recommend suitable care coordination interventions.

Use only these catalog entries:
${JSON.stringify(catalog)}

Return JSON:
{
  "intervention_ids": ["INT-001"],
  "rationale": "Explanation based on recorded risk factors"
}

Select only relevant interventions.
Do not invent diagnoses, medications or clinical facts.
`
      : `
Generate a patient-friendly discharge instruction draft
in ${language}.

Return JSON with exactly these string fields:
{
  "summary": "",
  "medications": "",
  "homeCare": "",
  "warningSigns": "",
  "followUp": ""
}

Do not invent medications, doses, appointments,
diagnoses or patient-specific treatment instructions.
Refer medication instructions to the clinician-approved
prescription. Clearly state that follow-up arrangements
must be confirmed by the care team.
`

    const prompt = `
You are a hospital care coordination support assistant.

This is a research prototype using synthetic patient data.

Your output is a draft requiring clinician review.
Never prescribe treatment or claim clinical approval.
Do not modify the machine learning risk score.

Patient context:
${JSON.stringify(clinicalContext)}

${task}

Return valid JSON only.
`

    const result = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: prompt }
              ]
            }
          ],
          generationConfig: {
            temperature: 0.2,
            responseMimeType: 'application/json'
          }
        })
      }
    )

    if (!result.ok) {
      console.error(
        'Gemini request failed:',
        result.status
      )

      return respond({
        error: 'Gemini unavailable. Use manual drafting.'
      }, 502)
    }

    const payload = await result.json()

    const rawText =
      payload.candidates?.[0]?.content?.parts
        ?.map((part: { text?: string }) =>
          part.text || ''
        )
        .join('')

    if (!rawText) {
      throw new Error('Empty AI response')
    }

    const generated = JSON.parse(rawText)

    if (mode === 'interventions') {

      if (
        !Array.isArray(generated.intervention_ids) ||
        typeof generated.rationale !== 'string'
      ) {
        throw new Error('Invalid AI response')
      }

      const ids = [
        ...new Set(generated.intervention_ids)
      ]

      if (
        ids.length === 0 ||
        ids.some(id =>
          !catalog.some(item => item.id === id)
        ) ||
        !generated.rationale.trim()
      ) {
        throw new Error('Invalid recommendations')
      }

      return respond({
        success: true,
        source: 'Gemini',
        intervention_ids: ids,
        rationale: generated.rationale,
        review_required: true
      })
    }

    const fields = [
      'summary',
      'medications',
      'homeCare',
      'warningSigns',
      'followUp'
    ]

    const instructions: Record<string, string> = {}

    for (const field of fields) {

      if (
        typeof generated[field] !== 'string' ||
        !generated[field].trim()
      ) {
        throw new Error('Incomplete discharge draft')
      }

      instructions[field] =
        generated[field].slice(0, 4000)
    }

    return respond({
      success: true,
      source: 'Gemini',
      instructions,
      language,
      review_required: true
    })

  } catch (error) {

    console.error(
      error instanceof Error
        ? error.message
        : String(error)
    )

    return respond({
      error: 'Unable to generate AI draft'
    }, 500)
  }
})
