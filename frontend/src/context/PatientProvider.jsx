
import { useState, useEffect } from 'react'
import { PatientContext } from './patientContext'
import { initialPatients } from '../data/patients'

const STORAGE_KEY = 'carebridge_demo_patients_v1'

function loadPatients() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)

    if (stored) {
      const parsed = JSON.parse(stored)

      if (Array.isArray(parsed)) {
        return parsed
      }
    }
  } catch (error) {
    console.error('Unable to load demo patients', error)
  }

  return initialPatients
}

export default function PatientProvider({ children }) {
  const [patients, setPatients] = useState(loadPatients)
  const [storageError, setStorageError] = useState(false)

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(patients)
      )

      setStorageError(false)
    } catch {
      setStorageError(true)
    }
  }, [patients])

  function addPatient(data) {
    
    const id = crypto.randomUUID()

    setPatients(previous => {
      const maxNumber = previous.reduce((max, patient) => {
        const number = Number(
          patient.patient_code.split('-')[1]
        )

        return Math.max(max, number || 0)
      }, 0)

      const patientCode =
        `CB-${String(maxNumber + 1).padStart(3, '0')}`

      const patient = {
        ...data,
        id,
        patient_code: patientCode,
       risk_score: null,
risk_level: 'Not Assessed',
risk_drivers: [],
assessment_id: null,
model_version: null,
assessed_at: null,
review_status: 'Not Started',
        created_at: new Date().toISOString()
      }

      return [...previous, patient]
    })

    return id
  }

  function updatePatient(id, data) {
    setPatients(previous =>
      previous.map(patient =>
        patient.id === id
          ? {
              ...patient,
              ...data,
              id: patient.id,
              patient_code: patient.patient_code,
              risk_score: null,
              risk_level: 'Not Assessed',
              review_status: 'Not Started',
              updated_at: new Date().toISOString()
            }
          : patient
      )
    )
  }

  function getPatient(id) {
    return patients.find(patient => patient.id === id)
  }

  return (
    <PatientContext.Provider
      value={{
        patients,
        addPatient,
        updatePatient,
        getPatient,
        storageError
      }}
    >
      {children}
    </PatientContext.Provider>
  )
}
