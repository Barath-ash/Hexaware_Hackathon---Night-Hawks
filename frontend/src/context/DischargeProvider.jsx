
import { useState, useRef } from 'react'

import { DischargeContext } from './dischargeContext'

import usePatients from '../hooks/usePatients'
import useCare from '../hooks/useCare'

import {
  createDischargeDraft,
  isDischargeCurrent
} from '../utils/discharge'

const STORAGE_KEY = 'carebridge_demo_discharge_v1'

function loadDocuments() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)

    if (stored) {
      const parsed = JSON.parse(stored)

      if (Array.isArray(parsed)) {
        return parsed
      }
    }
  } catch (error) {
    console.error(
      'Unable to load discharge documents',
      error
    )
  }

  return []
}

export default function DischargeProvider({ children }) {
  const { getPatient } = usePatients()

  const {
    tasks,
    demoRole,
    isTaskCurrent
  } = useCare()

  const [documents, setDocuments] =
    useState(loadDocuments)

  const documentsRef = useRef(documents)

  const [storageError, setStorageError] =
    useState(false)

  function commit(nextDocuments) {
    documentsRef.current = nextDocuments
    setDocuments(nextDocuments)

    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(nextDocuments)
      )

      setStorageError(false)
    } catch (error) {
      console.error(
        'Unable to save discharge documents',
        error
      )

      setStorageError(true)
    }
  }

  function getPatientTasks(patientId) {
    return tasks.filter(task =>
      task.patient_id === patientId &&
      isTaskCurrent(task)
    )
  }

  function isDocumentCurrent(document) {
    const patient = getPatient(document.patient_id)

    return isDischargeCurrent(
      document,
      patient,
      getPatientTasks(document.patient_id)
    )
  }

  function getPatientDocuments(patientId) {
    return documents
      .filter(
        document => document.patient_id === patientId
      )
      .sort(
        (a, b) =>
          new Date(b.created_at) -
          new Date(a.created_at)
      )
  }

  function saveDraft({
    patientId,
    language,
    instructions,
    documentId = null
  }) {
    if (demoRole !== 'coordinator') {
      throw new Error(
        'Switch to the coordinator demo role.'
      )
    }

    const patient = getPatient(patientId)

    if (!patient) {
      throw new Error('Patient not found.')
    }

    const current = documentsRef.current

    const existing = current.find(
      document => document.id === documentId
    )

    if (documentId && !existing) {
      throw new Error('Discharge document not found.')
    }

    if (
      existing &&
      (
        existing.status !== 'Draft' ||
        existing.patient_id !== patientId
      )
    ) {
      throw new Error(
        'Only existing draft documents can be edited.'
      )
    }

    const pending = current.some(document =>
      document.patient_id === patientId &&
      document.status === 'Pending Review' &&
      isDocumentCurrent(document)
    )

    if (pending) {
      throw new Error(
        'A current discharge document is awaiting review.'
      )
    }

    const draft = createDischargeDraft({
      patient,
      tasks: getPatientTasks(patientId),
      language,
      instructions
    })

    if (existing) {
      draft.id = existing.id
      draft.created_at = existing.created_at
      draft.updated_at = new Date().toISOString()
    }

    const nextDocuments = existing
      ? current.map(document =>
          document.id === existing.id
            ? draft
            : document
        )
      : [...current, draft]

    commit(nextDocuments)

    return draft
  }

  function submitDocument(documentId) {
    if (demoRole !== 'coordinator') {
      throw new Error(
        'Only the coordinator demo role can submit drafts.'
      )
    }

    const current = documentsRef.current

    const document = current.find(
      item => item.id === documentId
    )

    if (!document || document.status !== 'Draft') {
      throw new Error('A valid draft is required.')
    }

    if (!isDocumentCurrent(document)) {
      throw new Error(
        'Patient information has changed. Update the draft.'
      )
    }

    const pending = current.some(item =>
      item.patient_id === document.patient_id &&
      item.status === 'Pending Review' &&
      isDocumentCurrent(item)
    )

    if (pending) {
      throw new Error(
        'Another document is already awaiting review.'
      )
    }

    commit(
      current.map(item =>
        item.id === documentId
          ? {
              ...item,
              status: 'Pending Review',
              submitted_at: new Date().toISOString()
            }
          : item
      )
    )
  }

  function reviewDocument(
    documentId,
    decision,
    notes
  ) {
    if (demoRole !== 'clinician') {
      throw new Error(
        'Only the clinician demo role can review documents.'
      )
    }

    if (!['Approved', 'Rejected'].includes(decision)) {
      throw new Error('Invalid review decision.')
    }

    if (!notes?.trim()) {
      throw new Error('Review notes are required.')
    }

    const current = documentsRef.current

    const document = current.find(
      item => item.id === documentId
    )

    if (
      !document ||
      document.status !== 'Pending Review'
    ) {
      throw new Error(
        'This document is not awaiting review.'
      )
    }

    if (!isDocumentCurrent(document)) {
      throw new Error(
        'This document is outdated. Create a revised draft.'
      )
    }

    const timestamp = new Date().toISOString()

    const updated = current.map(item => {
      if (item.id === documentId) {
        return {
          ...item,
          status: decision,
          reviewed_at: timestamp,
          reviewed_by: 'Demo Clinician',
          review_notes: notes.trim()
        }
      }

      if (
        decision === 'Approved' &&
        item.patient_id === document.patient_id &&
        item.language === document.language &&
        item.status === 'Approved'
      ) {
        return {
          ...item,
          status: 'Superseded',
          superseded_at: timestamp
        }
      }

      return item
    })

    commit(updated)
  }

  return (
    <DischargeContext.Provider
      value={{
        documents,
        storageError,
        getPatientTasks,
        getPatientDocuments,
        isDocumentCurrent,
        saveDraft,
        submitDocument,
        reviewDocument
      }}
    >
      {children}
    </DischargeContext.Provider>
  )
}
