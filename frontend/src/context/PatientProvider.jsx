
import {
  useState,
  useEffect,
  useCallback,
  useRef
} from 'react'

import { PatientContext } from './patientContext'

import {
  fetchPatients,
  registerPatient,
  updatePatientRecord
} from '../services/patient.service'

export default function PatientProvider({ children }) {
  const [patients, setPatients] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const requestRef = useRef(0)

const refreshPatients = useCallback(
  async ({ background = false } = {}) => {    const requestId = ++requestRef.current

    if (!background) {
  setLoading(true)
}
    setError('')

    try {
      const records = await fetchPatients()

      if (requestId === requestRef.current) {
        setPatients(records)
      }

      return records

    } catch (error) {
      if (requestId === requestRef.current) {
        setError(error.message)
      }

      throw error

    } finally {
      if (requestId === requestRef.current) {
        setLoading(false)
      }
    }
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => {
      refreshPatients().catch(() => {})
    }, 0)

    return () => {
      clearTimeout(timer)
      requestRef.current += 1
    }
  }, [refreshPatients])

  async function addPatient(data) {
    setSaving(true)
    setError('')

    try {
      const patientId = await registerPatient(data)

      await refreshPatients().catch(() => {})

      return patientId

    } catch (error) {
      setError(error.message)
      throw error

    } finally {
      setSaving(false)
    }
  }

  async function updatePatient(id, data) {
    const patient = patients.find(
      item => item.id === id
    )

    if (!patient) {
      throw new Error('Patient not found.')
    }

    if (!patient.encounter_id) {
      throw new Error('Patient encounter not found.')
    }

    setSaving(true)
    setError('')

    try {
      await updatePatientRecord(
        id,
        patient.encounter_id,
        data
      )

      await refreshPatients().catch(() => {})

      return id

    } catch (error) {
      setError(error.message)
      throw error

    } finally {
      setSaving(false)
    }
  }

  function getPatient(id) {
    return patients.find(
      patient => patient.id === id
    )
  }

  return (
    <PatientContext.Provider
      value={{
        patients,
        loading,
        saving,
        error,
        storageError: Boolean(error),
        addPatient,
        updatePatient,
        getPatient,
        refreshPatients
      }}
    >
      {children}
    </PatientContext.Provider>
  )
}
