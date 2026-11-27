
import {
  useState,
  useRef,
} from 'react'

import { CareContext } from './careContext'
import usePatients from '../hooks/usePatients'

import {
  createCarePlan,
  reviewCarePlan,
  isPlanCurrent
} from '../utils/care'
import useAuth from '../hooks/useAuth'

const STORAGE_KEY = 'carebridge_demo_care_v1'

const initialState = {
  plans: [],
  reviews: [],
  tasks: [],
  auditLogs: []
}

function loadState() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)

    if (stored) {
      const parsed = JSON.parse(stored)

      const valid = Object.keys(initialState)
        .every(key => Array.isArray(parsed[key]))

      if (valid) return parsed
    }
  } catch (error) {
    console.error('Unable to load care data', error)
  }

  return initialState
}

function createAudit(action, entityId, details) {
  return {
    id: crypto.randomUUID(),
    action,
    entity_id: entityId,
    details,
    timestamp: new Date().toISOString()
  }
}

export default function CareProvider({ children }) {
  const { getPatient } = usePatients()

  const [state, setState] = useState(loadState)

  const stateRef = useRef(state)

  const [storageError, setStorageError] =
    useState(false)

 const { role, profile } = useAuth()

const demoRole = role

function setDemoRole() {
  // Role is controlled by authenticated user profile.
  // Manual role switching is disabled.
}

 

 function commit(nextState) {
  stateRef.current = nextState
  setState(nextState)

  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(nextState)
    )

    setStorageError(false)
  } catch {
    setStorageError(true)
  }
}

  function submitPlan({
    patientId,
    interventionIds,
    rationale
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

    const current = stateRef.current

    const existing = current.plans.find(
      plan =>
        plan.patient_id === patientId &&
        ['Pending', 'Approved', 'Modified']
          .includes(plan.status) &&
        isPlanCurrent(plan, patient)
    )

    if (existing) {
      throw new Error(
        'A current pending or approved plan already exists.'
      )
    }

    const plan = createCarePlan({
      patient,
      interventionIds,
      rationale,
      source: 'Manual'
    })

    commit({
      ...current,

      plans: [...current.plans, plan],

      auditLogs: [
        ...current.auditLogs,
        createAudit(
          'CARE_PLAN_SUBMITTED',
          plan.id,
          'Manual care plan submitted for review.'
        )
      ]
    })

    return plan
  }

  function submitReview({
    planId,
    decision,
    approvedIds,
    notes
  }) {
    if (demoRole !== 'clinician') {
      throw new Error(
        'Only the clinician demo role can review plans.'
      )
    }

    const current = stateRef.current

    const plan = current.plans.find(
      item => item.id === planId
    )

    if (!plan) {
      throw new Error('Care plan not found.')
    }

    const patient = getPatient(plan.patient_id)

    const result = reviewCarePlan({
      plan,
      patient,
      decision,
      approvedIds,
      notes,
reviewer: profile?.full_name || 'Clinician'    })

    commit({
      ...current,

      plans: current.plans.map(item =>
        item.id === planId
          ? result.plan
          : item
      ),

      reviews: [
        ...current.reviews,
        result.review
      ],

      tasks: [
        ...current.tasks,
        ...result.tasks
      ],

      auditLogs: [
        ...current.auditLogs,

        createAudit(
          'CARE_PLAN_REVIEWED',
          planId,
          decision
        ),

        ...result.tasks.map(task =>
          createAudit(
            'FOLLOW_UP_CREATED',
            task.id,
            task.intervention_id
          )
        )
      ]
    })

    return result
  }

  function getPatientPlans(patientId) {
    return state.plans
      .filter(plan => plan.patient_id === patientId)
      .sort(
        (a, b) =>
          new Date(b.created_at) -
          new Date(a.created_at)
      )
  }

  function getPlanReview(planId) {
    return state.reviews.find(
      review => review.plan_id === planId
    )
  }

  function isTaskCurrent(task) {
    const plan = state.plans.find(
      item => item.id === task.plan_id
    )

    return Boolean(
      plan &&
      isPlanCurrent(
        plan,
        getPatient(task.patient_id)
      )
    )
  }


function scheduleTask(taskId, data) {
  if (demoRole !== 'coordinator') {
    throw new Error(
      'Only the coordinator demo role can schedule tasks.'
    )
  }

  const current = stateRef.current

  const task = current.tasks.find(
    item => item.id === taskId
  )

  if (!task) {
    throw new Error('Follow-up task not found.')
  }

  if (task.status === 'Completed') {
    throw new Error(
      'Completed tasks cannot be rescheduled.'
    )
  }

  if (!isTaskCurrent(task)) {
    throw new Error(
      'This task belongs to an outdated care plan.'
    )
  }

  if (!data.assigned_to?.trim()) {
    throw new Error('An assignee is required.')
  }

  if (!data.due_at || !data.scheduled_at) {
    throw new Error(
      'Due date and scheduled date are required.'
    )
  }

  const dueDate = new Date(data.due_at)
  const scheduledDate = new Date(data.scheduled_at)

  if (
    Number.isNaN(dueDate.getTime()) ||
    Number.isNaN(scheduledDate.getTime())
  ) {
    throw new Error('Invalid date or time.')
  }

  if (scheduledDate > dueDate) {
    throw new Error(
      'Scheduled date cannot be after the due date.'
    )
  }

  if (scheduledDate.getTime() <= Date.now()) {
    throw new Error(
      'Scheduled date must be in the future.'
    )
  }

  const timestamp = new Date().toISOString()

  const updatedTask = {
    ...task,
    assigned_to: data.assigned_to.trim(),
    due_at: dueDate.toISOString(),
    scheduled_at: scheduledDate.toISOString(),
    scheduling_notes: data.notes?.trim() || '',
    status: 'Scheduled',
    updated_at: timestamp
  }

  commit({
    ...current,

    tasks: current.tasks.map(item =>
      item.id === taskId
        ? updatedTask
        : item
    ),

    auditLogs: [
      ...current.auditLogs,
      createAudit(
        'FOLLOW_UP_SCHEDULED',
        taskId,
        `Assigned to ${updatedTask.assigned_to}`
      )
    ]
  })

  return updatedTask
}


function completeTask(taskId, notes) {
  if (demoRole !== 'coordinator') {
    throw new Error(
      'Only the coordinator demo role can record completion.'
    )
  }

  const current = stateRef.current

  const task = current.tasks.find(
    item => item.id === taskId
  )

  if (!task) {
    throw new Error('Follow-up task not found.')
  }

  if (task.status === 'Completed') {
    throw new Error(
      'This task is already completed.'
    )
  }

  if (!isTaskCurrent(task)) {
    throw new Error(
      'This task belongs to an outdated care plan.'
    )
  }

  if (task.status !== 'Scheduled') {
    throw new Error(
      'Schedule and assign the task before completion.'
    )
  }

  if (!notes?.trim()) {
    throw new Error(
      'Completion notes are required.'
    )
  }

  const timestamp = new Date().toISOString()

  const updatedTask = {
    ...task,
    status: 'Completed',
    notes: notes.trim(),
    completed_at: timestamp,
    updated_at: timestamp
  }

  commit({
    ...current,

    tasks: current.tasks.map(item =>
      item.id === taskId
        ? updatedTask
        : item
    ),

    auditLogs: [
      ...current.auditLogs,
      createAudit(
        'FOLLOW_UP_COMPLETED',
        taskId,
        'Follow-up completion recorded.'
      )
    ]
  })

  return updatedTask
}
function getTaskHistory(taskId) {
  return state.auditLogs
    .filter(log => log.entity_id === taskId)
    .sort(
      (a, b) =>
        new Date(b.timestamp) -
        new Date(a.timestamp)
    )
}

  return (
  <CareContext.Provider
    value={{
      ...state,
      storageError,
      demoRole,
      setDemoRole,
      submitPlan,
      submitReview,
      getPatientPlans,
      getPlanReview,
      isTaskCurrent,
      scheduleTask,
      completeTask,
      getTaskHistory
    }}
  >
    {children}
  </CareContext.Provider>
)
}
