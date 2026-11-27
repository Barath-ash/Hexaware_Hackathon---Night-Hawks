
import { supabase } from './supabase'

const patientFields = [
  'name',
  'age_group',
  'gender',
  'department',
  'admission_date',
  'discharge_date',
  'admission_type_id',
  'time_in_hospital',
  'number_inpatient',
  'number_emergency',
  'number_outpatient',
  'num_medications',
  'num_lab_procedures',
  'num_procedures',
  'number_diagnoses',
  'diag_1',
  'diag_2',
  'diag_3',
  'insulin',
  'change',
  'diabetesMed',
  'clinical_notes'
]

// ==========================================
// PREPARE PATIENT DATA
// ==========================================

function preparePatientData(data) {
  return Object.fromEntries(
    patientFields.map(field => [
      field,
      data[field]
    ])
  )
}

// ==========================================
// NORMALIZE PATIENT RECORD
// ==========================================

function normalizePatient(patient) {
  const encounters = [...(patient.encounters || [])]

  encounters.sort(
    (a, b) =>
      new Date(b.admission_date) -
        new Date(a.admission_date) ||
      new Date(b.created_at) -
        new Date(a.created_at)
  )

  const encounter = encounters[0]

  if (!encounter) return null

  const assessments = [
    ...(encounter.risk_assessments || [])
  ].sort(
    (a, b) =>
      new Date(b.created_at) -
      new Date(a.created_at)
  )

  const latestAssessment = assessments[0]

  const patientVersion =
    patient.updated_at || patient.created_at

  const encounterVersion =
    encounter.updated_at || encounter.created_at

  const currentVersion = Math.max(
    new Date(patientVersion).getTime(),
    new Date(encounterVersion).getTime()
  )

 const assessmentIsCurrent =
  Boolean(
    latestAssessment &&
    latestAssessment.patient_version === patientVersion &&
    latestAssessment.encounter_version === encounterVersion
  )

  const assessment = assessmentIsCurrent
    ? latestAssessment
    : null

  const encounterData = { ...encounter }

  delete encounterData.risk_assessments

  return {
    ...encounterData,

    id: patient.id,

    encounter_id: encounter.id,

    patient_code: patient.patient_code,

    name: patient.name,

    age_group: patient.age_group,

    gender: patient.gender,

    created_at: patient.created_at,

    updated_at: new Date(
      currentVersion
    ).toISOString(),

    patient_version: patientVersion,

    encounter_version: encounterVersion,

    risk_score: assessment?.risk_score ?? null,

    risk_level:
      assessment?.risk_level || 'Not Assessed',

    risk_drivers:
      assessment?.risk_drivers || [],

    assessment_id:
      assessment?.id || null,

    model_version:
      assessment?.model_version || null,

    assessed_at:
      assessment?.created_at || null,

    review_status:
      assessment?.review_status || 'Not Started',

    previous_assessments: assessments
  }
}

// ==========================================
// FETCH PATIENTS
// ==========================================

export async function fetchPatients() {
  const { data, error } = await supabase
    .from('patients')
    .select(`
      *,
      encounters (
        *,
        risk_assessments (*)
      )
    `)
    .order('created_at', {
      ascending: false
    })

  if (error) {
    throw new Error(error.message)
  }

  return (data || [])
    .map(normalizePatient)
    .filter(Boolean)
}

// ==========================================
// REGISTER PATIENT
// ==========================================

export async function registerPatient(data) {
  const { data: patientId, error } =
    await supabase.rpc('register_patient', {
      p_data: preparePatientData(data)
    })

  if (error) {
    throw new Error(error.message)
  }

  return patientId
}

// ==========================================
// UPDATE PATIENT
// ==========================================

export async function updatePatientRecord(
  patientId,
  encounterId,
  data
) {
  const { error } = await supabase.rpc(
    'update_patient_record',
    {
      p_patient_id: patientId,
      p_encounter_id: encounterId,
      p_data: preparePatientData(data)
    }
  )

  if (error) {
    throw new Error(error.message)
  }

  return patientId
}
