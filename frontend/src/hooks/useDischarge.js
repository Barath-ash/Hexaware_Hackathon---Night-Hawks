import { useContext } from 'react'
import { DischargeContext } from '../context/dischargeContext'

export default function useDischarge() {
  const context = useContext(DischargeContext)

  if (!context) {
    throw new Error(
      'useDischarge must be used inside DischargeProvider'
    )
  }

  return context
}