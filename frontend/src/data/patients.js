
export const departments = [
  'General Medicine',
  'Diabetology',
  'Cardiology',
  'Nephrology',
  'Neurology',
  'Pulmonology',
  'Orthopedics',
  'Other'
]

export const ageGroups = Array.from(
  { length: 10 },
  (_, i) => `[${i * 10}-${(i + 1) * 10})`
)

export const emptyPatient = {
  name: '',
  age_group: '',
  gender: '',
  department: '',
  admission_date: '',
  discharge_date: '',
  admission_type_id: 1,

  time_in_hospital: 1,
  number_inpatient: 0,
  number_emergency: 0,
  number_outpatient: 0,

  num_medications: 0,
  num_lab_procedures: 0,
  num_procedures: 0,
  number_diagnoses: 1,

  diag_1: '',
  diag_2: '',
  diag_3: '',

  insulin: 'No',
  change: 'No',
  diabetesMed: 'No',

  clinical_notes: ''
}

export const initialPatients = [
  {
    ...emptyPatient,
    id: 'demo-001',
    patient_code: 'CB-001',
    name: 'Demo Patient A',
    age_group: '[60-70)',
    gender: 'Male',
    department: 'Diabetology',
    admission_date: '2026-11-20',
    discharge_date: '2026-11-27',
    time_in_hospital: 7,
    number_inpatient: 3,
    number_emergency: 2,
    number_outpatient: 1,
    num_medications: 18,
    num_lab_procedures: 42,
    num_procedures: 2,
    number_diagnoses: 6,
    diag_1: '250.00',
    diag_2: '401.9',
    diag_3: '428',
    insulin: 'Steady',
    change: 'Ch',
    diabetesMed: 'Yes',
    clinical_notes: 'Synthetic demonstration record.',
    risk_score: null,
    risk_level: 'Not Assessed',
    review_status: 'Not Started'
  },
  {
    ...emptyPatient,
    id: 'demo-002',
    patient_code: 'CB-002',
    name: 'Demo Patient B',
    age_group: '[50-60)',
    gender: 'Female',
    department: 'Cardiology',
    admission_date: '2026-11-23',
    discharge_date: '2026-11-27',
    time_in_hospital: 4,
    number_inpatient: 1,
    num_medications: 12,
    num_lab_procedures: 30,
    number_diagnoses: 3,
    diag_1: '428',
    diag_2: '250.00',
    diabetesMed: 'Yes',
    clinical_notes: 'Synthetic demonstration record.',
    risk_score: null,
    risk_level: 'Not Assessed',
    review_status: 'Not Started'
  },
  {
    ...emptyPatient,
    id: 'demo-003',
    patient_code: 'CB-003',
    name: 'Demo Patient C',
    age_group: '[30-40)',
    gender: 'Female',
    department: 'General Medicine',
    admission_date: '2026-11-25',
    discharge_date: '2026-11-27',
    time_in_hospital: 2,
    num_medications: 5,
    num_lab_procedures: 15,
    number_diagnoses: 2,
    diag_1: '250.00',
    diabetesMed: 'Yes',
    clinical_notes: 'Synthetic demonstration record.',
    risk_score: null,
    risk_level: 'Not Assessed',
    review_status: 'Not Started'
  },
  {
    ...emptyPatient,
    id: 'demo-004',
    patient_code: 'CB-004',
    name: 'Demo Patient D',
    age_group: '[70-80)',
    gender: 'Male',
    department: 'Diabetology',
    admission_date: '2026-11-19',
    discharge_date: '2026-11-27',
    time_in_hospital: 8,
    number_inpatient: 4,
    number_emergency: 2,
    num_medications: 22,
    num_lab_procedures: 48,
    number_diagnoses: 8,
    diag_1: '250.02',
    diag_2: '585',
    insulin: 'Up',
    change: 'Ch',
    diabetesMed: 'Yes',
    clinical_notes: 'Synthetic demonstration record.',
    risk_score: null,
    risk_level: 'Not Assessed',
    review_status: 'Not Started'
  }
]
