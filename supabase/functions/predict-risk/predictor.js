
const featureLabels = {
  age: 'Patient age',
  gender: 'Gender',
  admission_type_id: 'Admission type',
  time_in_hospital: 'Length of hospital stay',
  num_lab_procedures: 'Laboratory procedures',
  num_procedures: 'Medical procedures',
  num_medications: 'Number of medications',
  number_outpatient: 'Previous outpatient visits',
  number_emergency: 'Previous emergency visits',
  number_inpatient: 'Previous inpatient admissions',
  number_diagnoses: 'Number of diagnoses',
  diag_1: 'Primary diagnosis',
  diag_2: 'Secondary diagnosis',
  diag_3: 'Additional diagnosis',
  insulin: 'Insulin treatment',
  change: 'Medication changes',
  diabetesMed: 'Diabetes medication'
}

function diagnosisGroup(value) {
  const code = String(value ?? '').trim()

  if (!code || code === '?') return 'Unknown'

  if (code.startsWith('250')) return 'Diabetes'

  if (code.startsWith('V') || code.startsWith('E')) {
    return 'Other'
  }

  const number = Number(code)

  if (!Number.isFinite(number)) return 'Unknown'

  if (
    (number >= 390 && number < 460) ||
    number === 785
  ) return 'Circulatory'

  if (
    (number >= 460 && number < 520) ||
    number === 786
  ) return 'Respiratory'

  if (
    (number >= 520 && number < 580) ||
    number === 787
  ) return 'Digestive'

  if (
    (number >= 580 && number < 630) ||
    number === 788
  ) return 'Genitourinary'

  if (number >= 710 && number < 740)
    return 'Musculoskeletal'

  if (number >= 800 && number < 1000)
    return 'Injury'

  if (number >= 140 && number < 240)
    return 'Neoplasms'

  return 'Other'
}

function categoryValue(row, field) {
  const value = row[field]

  if (field.startsWith('diag_')) {
    return diagnosisGroup(value)
  }

  if (
    value === null ||
    value === undefined ||
    value === '' ||
    value === '?'
  ) {
    return 'Unknown'
  }

  return String(value).trim()
}

function numericValue(value) {
  if (
    value === null ||
    value === undefined ||
    value === '' ||
    value === '?'
  ) {
    return null
  }

  const number = Number(value)

  return Number.isFinite(number)
    ? number
    : null
}

function sigmoid(value) {
  if (value >= 0) {
    return 1 / (1 + Math.exp(-value))
  }

  const exponential = Math.exp(value)

  return exponential / (1 + exponential)
}

// Apply the same preprocessing used during training.

function transformRow(row, preprocessor) {
  return preprocessor.features.map(feature => {
    if (feature.type === 'numeric') {
      const stats =
        preprocessor.numericStats[feature.field]

      const value =
        numericValue(row[feature.field]) ??
        stats.mean

      return (value - stats.mean) / stats.std
    }

    let value = categoryValue(row, feature.field)

    if (
      !preprocessor.categories[feature.field]
        .includes(value)
    ) {
      value = 'Unknown'
    }

    return value === feature.value ? 1 : 0
  })
}

// Convert Supabase patient records into ML inputs.

export function prepareInput(patient, encounter) {
  return {
    age: patient.age_group,
    gender: patient.gender,
    admission_type_id: encounter.admission_type_id,
    time_in_hospital: encounter.time_in_hospital,
    num_lab_procedures: encounter.num_lab_procedures,
    num_procedures: encounter.num_procedures,
    num_medications: encounter.num_medications,
    number_outpatient: encounter.number_outpatient,
    number_emergency: encounter.number_emergency,
    number_inpatient: encounter.number_inpatient,
    number_diagnoses: encounter.number_diagnoses,
    diag_1: encounter.diag_1,
    diag_2: encounter.diag_2,
    diag_3: encounter.diag_3,
    insulin: encounter.insulin,
    change: encounter.change,
    diabetesMed: encounter.diabetesMed
  }
}

// Generate actual model predictions.

export function predictRisk(input, model) {
  const features = transformRow(
    input,
    model.preprocessor
  )

  if (features.length !== model.weights.length) {
    throw new Error('Model feature count mismatch')
  }

  let logit = model.bias

  const groupedContributions = {}

  for (let i = 0; i < features.length; i++) {
    const contribution =
      features[i] * model.weights[i]

    logit += contribution

    const field =
      model.preprocessor.features[i].field

    groupedContributions[field] =
      (groupedContributions[field] || 0) +
      contribution
  }

  const riskScore = sigmoid(logit)

  if (!Number.isFinite(riskScore)) {
    throw new Error('Invalid model prediction')
  }

  let riskLevel = 'Low'

  if (riskScore >= model.thresholds.high) {
    riskLevel = 'High'
  } else if (
    riskScore >= model.thresholds.medium
  ) {
    riskLevel = 'Medium'
  }

  const riskDrivers = Object.entries(
    groupedContributions
  )
    .map(([field, contribution]) => ({
      feature: field,

      label: featureLabels[field] || field,

      value: input[field] ?? 'Unknown',

      contribution,

      direction:
        contribution > 0
          ? 'increases'
          : contribution < 0
            ? 'decreases'
            : 'neutral'
    }))
    .sort(
      (a, b) =>
        Math.abs(b.contribution) -
        Math.abs(a.contribution)
    )

  return {
    risk_score: riskScore,
    risk_level: riskLevel,
    risk_drivers: riskDrivers,
    model_version: model.version,
    thresholds: model.thresholds
  }
}
