
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { parse } from 'csv-parse/sync'

const ROOT = fileURLToPath(
  new URL('../', import.meta.url)
)

export const numericFields = [
  'time_in_hospital',
  'num_lab_procedures',
  'num_procedures',
  'num_medications',
  'number_outpatient',
  'number_emergency',
  'number_inpatient',
  'number_diagnoses'
]

export const categoricalFields = [
  'age',
  'gender',
  'admission_type_id',
  'diag_1',
  'diag_2',
  'diag_3',
  'insulin',
  'change',
  'diabetesMed'
]

function findFile(directory, filename) {
  for (const entry of fs.readdirSync(directory, {
    withFileTypes: true
  })) {
    const location = path.join(directory, entry.name)

    if (entry.isDirectory()) {
      const result = findFile(location, filename)

      if (result) return result
    } else if (entry.name === filename) {
      return location
    }
  }

  return null
}

export function diagnosisGroup(value) {
  const code = String(value ?? '').trim()

  if (!code || code === '?') return 'Unknown'

  if (code.startsWith('250')) return 'Diabetes'

  if (code.startsWith('V') || code.startsWith('E')) {
    return 'Other'
  }

  const number = Number(code)

  if (!Number.isFinite(number)) return 'Unknown'

  if (number >= 390 && number < 460 || number === 785)
    return 'Circulatory'

  if (number >= 460 && number < 520 || number === 786)
    return 'Respiratory'

  if (number >= 520 && number < 580 || number === 787)
    return 'Digestive'

  if (number >= 580 && number < 630 || number === 788)
    return 'Genitourinary'

  if (number >= 710 && number < 740)
    return 'Musculoskeletal'

  if (number >= 800 && number < 1000)
    return 'Injury'

  if (number >= 140 && number < 240)
    return 'Neoplasms'

  return 'Other'
}

export function categoryValue(row, field) {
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

export function loadDataset() {
  const csvPath = findFile(
    path.join(ROOT, 'data'),
    'diabetic_data.csv'
  )

  if (!csvPath) {
    throw new Error('diabetic_data.csv was not found.')
  }

  console.log('Loading dataset:', csvPath)

  const rows = parse(
    fs.readFileSync(csvPath, 'utf8'),
    {
      columns: true,
      skip_empty_lines: true,
      trim: true,
      bom: true
    }
  )

  console.log('Original records:', rows.length)

  // Exclude death and hospice dispositions.
  const excludedDispositions = new Set([
    '11', '13', '14', '19', '20', '21'
  ])

  const cleaned = rows.filter(row =>
    ['<30', '>30', 'NO'].includes(row.readmitted) &&
    row.patient_nbr &&
    row.patient_nbr !== '?' &&
    !excludedDispositions.has(
      row.discharge_disposition_id
    )
  )

  console.log('Eligible records:', cleaned.length)

  return cleaned
}

function patientHash(value) {
  let hash = 2166136261

  for (const character of String(value)) {
    hash ^= character.charCodeAt(0)
    hash = Math.imul(hash, 16777619)
  }

  return (hash >>> 0) % 100
}

export function splitDataset(rows) {
  const train = []
  const validation = []
  const test = []

  for (const row of rows) {
    const bucket = patientHash(row.patient_nbr)

    if (bucket < 70) {
      train.push(row)
    } else if (bucket < 85) {
      validation.push(row)
    } else {
      test.push(row)
    }
  }

  console.log('Training records:', train.length)
  console.log('Validation records:', validation.length)
  console.log('Testing records:', test.length)

  return { train, validation, test }
}

export function fitPreprocessor(rows) {
  const numericStats = {}
  const categories = {}
  const features = []

  for (const field of numericFields) {
    const values = rows
      .map(row => numericValue(row[field]))
      .filter(value => value !== null)

    const mean = values.length
      ? values.reduce((sum, value) => sum + value, 0) /
        values.length
      : 0

    const variance = values.length
      ? values.reduce(
          (sum, value) => sum + (value - mean) ** 2,
          0
        ) / values.length
      : 0

    numericStats[field] = {
      mean,
      std: Math.sqrt(variance) || 1
    }

    features.push({
      name: field,
      field,
      type: 'numeric'
    })
  }

  for (const field of categoricalFields) {
    const values = new Set(
      rows.map(row => categoryValue(row, field))
    )

    values.add('Unknown')

    categories[field] = [...values].sort()

    for (const value of categories[field]) {
      features.push({
        name: `${field}=${value}`,
        field,
        value,
        type: 'categorical'
      })
    }
  }

  return {
    numericStats,
    categories,
    features
  }
}

export function transformRow(row, preprocessor) {
  return preprocessor.features.map(feature => {
    if (feature.type === 'numeric') {
      const stats =
        preprocessor.numericStats[feature.field]

      const value =
        numericValue(row[feature.field]) ?? stats.mean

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

export function transformDataset(rows, preprocessor) {
  return {
    X: rows.map(row =>
      transformRow(row, preprocessor)
    ),

    y: rows.map(row =>
      row.readmitted === '<30' ? 1 : 0
    )
  }
}
