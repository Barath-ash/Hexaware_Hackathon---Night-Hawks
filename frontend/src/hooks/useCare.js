import { useContext } from 'react'
import { CareContext } from '../context/careContext'

export default function useCare() {
  const context = useContext(CareContext)

  if (!context) {
    throw new Error(
      'useCare must be used inside CareProvider'
    )
  }

  return context
}