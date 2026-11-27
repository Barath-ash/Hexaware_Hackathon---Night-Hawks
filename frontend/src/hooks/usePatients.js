import { useContext } from 'react'
import { PatientContext } from '../context/patientContext'

export default function usePatients() {
  const context = useContext(PatientContext)

  if (!context) {
    throw new Error(
      'usePatients must be used inside PatientProvider'
    )
  }

  return context
}