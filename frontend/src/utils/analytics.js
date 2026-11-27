
import {
  hasAssessment,
  sortByRisk
} from './risk'

import {
  isPlanCurrent
} from './care'

import {
  getTaskStatus
} from './followups'

export function getDashboardAnalytics({
  patients,
  plans,
  reviews,
  tasks,
  documents,
  isTaskCurrent,
  isDocumentCurrent,
  now
}) {
  const patientMap = new Map(
    patients.map(patient => [patient.id, patient])
  )

  const assessedPatients = patients.filter(
    hasAssessment
  )

  const highRiskPatients = assessedPatients.filter(
    patient => patient.risk_level === 'High'
  )

  const mediumRiskPatients = assessedPatients.filter(
    patient => patient.risk_level === 'Medium'
  )

  const lowRiskPatients = assessedPatients.filter(
    patient => patient.risk_level === 'Low'
  )

  const pendingPlans = plans.filter(plan =>
    plan.status === 'Pending' &&
    isPlanCurrent(
      plan,
      patientMap.get(plan.patient_id)
    )
  )

  const pendingDischarges = documents.filter(
    document =>
      document.status === 'Pending Review' &&
      isDocumentCurrent(document)
  )

  const approvedDischarges = documents.filter(
    document =>
      document.status === 'Approved' &&
      isDocumentCurrent(document)
  )

  const enrichedTasks = tasks.map(task => ({
    ...task,
    display_status: getTaskStatus(
      task,
      isTaskCurrent(task),
      now
    )
  }))

  const pendingTasks = enrichedTasks.filter(
    task => task.display_status === 'Pending'
  )

  const scheduledTasks = enrichedTasks.filter(
    task => task.display_status === 'Scheduled'
  )

  const completedTasks = enrichedTasks.filter(
    task => task.display_status === 'Completed'
  )

  const overdueTasks = enrichedTasks.filter(
    task => task.display_status === 'Overdue'
  )

  const blockedTasks = enrichedTasks.filter(
    task => task.display_status === 'Blocked'
  )

  const activeTasks =
    pendingTasks.length +
    scheduledTasks.length +
    overdueTasks.length

  const eligibleTasks =
    activeTasks + completedTasks.length

  const completionRate = eligibleTasks
    ? Math.round(
        completedTasks.length /
        eligibleTasks * 100
      )
    : null

  const departmentMap = {}

  for (const patient of patients) {
    const department =
      patient.department || 'Other'

    if (!departmentMap[department]) {
      departmentMap[department] = {
        name: department,
        total: 0,
        assessed: 0,
        high: 0,
        medium: 0,
        low: 0,
        notAssessed: 0
      }
    }

    const entry = departmentMap[department]

    entry.total += 1

    if (!hasAssessment(patient)) {
      entry.notAssessed += 1
      continue
    }

    entry.assessed += 1

    if (patient.risk_level === 'High') {
      entry.high += 1
    }

    if (patient.risk_level === 'Medium') {
      entry.medium += 1
    }

    if (patient.risk_level === 'Low') {
      entry.low += 1
    }
  }

  const departments = Object.values(
    departmentMap
  ).sort((a, b) => b.total - a.total)

  const riskDistribution = [
    {
      name: 'High Risk',
      value: highRiskPatients.length,
      color: '#DC2626'
    },
    {
      name: 'Medium Risk',
      value: mediumRiskPatients.length,
      color: '#D97706'
    },
    {
      name: 'Low Risk',
      value: lowRiskPatients.length,
      color: '#16A34A'
    },
    {
      name: 'Not Assessed',
      value: patients.length -
        assessedPatients.length,
      color: '#CBD5E1'
    }
  ]

  const followUpDistribution = [
    {
      name: 'Pending',
      value: pendingTasks.length,
      color: '#D97706'
    },
    {
      name: 'Scheduled',
      value: scheduledTasks.length,
      color: '#2563EB'
    },
    {
      name: 'Completed',
      value: completedTasks.length,
      color: '#16A34A'
    },
    {
      name: 'Overdue',
      value: overdueTasks.length,
      color: '#DC2626'
    },
    {
      name: 'Blocked',
      value: blockedTasks.length,
      color: '#94A3B8'
    }
  ]

  const reviewDistribution = [
    {
      name: 'Pending',
      value: pendingPlans.length,
      color: '#D97706'
    },
    {
      name: 'Approved',
      value: reviews.filter(
        review => review.decision === 'Approved'
      ).length,
      color: '#16A34A'
    },
    {
      name: 'Modified',
      value: reviews.filter(
        review => review.decision === 'Modified'
      ).length,
      color: '#2563EB'
    },
    {
      name: 'Rejected',
      value: reviews.filter(
        review => review.decision === 'Rejected'
      ).length,
      color: '#DC2626'
    }
  ]

  return {
    totalPatients: patients.length,
    assessedPatients: assessedPatients.length,
    highRiskPatients: highRiskPatients.length,

    pendingReviews:
      pendingPlans.length +
      pendingDischarges.length,

    pendingCarePlans: pendingPlans.length,
    pendingDischarges: pendingDischarges.length,

    approvedDischarges: approvedDischarges.length,

    activeTasks,
    completedTasks: completedTasks.length,
    overdueTasks: overdueTasks.length,
    blockedTasks: blockedTasks.length,

    eligibleTasks,
    completionRate,

    riskDistribution,
    followUpDistribution,
    reviewDistribution,
    departments,

    priorityPatients: sortByRisk(
      highRiskPatients
    ).slice(0, 5)
  }
}
