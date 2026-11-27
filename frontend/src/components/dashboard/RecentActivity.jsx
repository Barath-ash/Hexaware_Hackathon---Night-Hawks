
import {
  History,
  ClipboardCheck,
  CalendarCheck,
  FileText,
  UserRound
} from 'lucide-react'

import {
  formatTaskDate
} from '../../utils/followups'

const actionConfig = {
  CARE_PLAN_SUBMITTED: {
    label: 'Care Plan Submitted',
    icon: ClipboardCheck,
    style: 'bg-amber-50 text-amber-600'
  },

  CARE_PLAN_REVIEWED: {
    label: 'Care Plan Reviewed',
    icon: ClipboardCheck,
    style: 'bg-green-50 text-green-600'
  },

  FOLLOW_UP_CREATED: {
    label: 'Follow-up Created',
    icon: CalendarCheck,
    style: 'bg-blue-50 text-blue-600'
  },

  FOLLOW_UP_SCHEDULED: {
    label: 'Follow-up Scheduled',
    icon: CalendarCheck,
    style: 'bg-blue-50 text-blue-600'
  },

  FOLLOW_UP_COMPLETED: {
    label: 'Follow-up Completed',
    icon: CalendarCheck,
    style: 'bg-green-50 text-green-600'
  },

  PATIENT_REGISTERED: {
    label: 'Patient Registered',
    icon: UserRound,
    style: 'bg-teal-50 text-teal-600'
  },

  DISCHARGE_CREATED: {
    label: 'Discharge Draft Created',
    icon: FileText,
    style: 'bg-slate-100 text-slate-600'
  },

  DISCHARGE_SUBMITTED: {
    label: 'Discharge Submitted',
    icon: FileText,
    style: 'bg-amber-50 text-amber-600'
  },

  DISCHARGE_REVIEWED: {
    label: 'Discharge Reviewed',
    icon: FileText,
    style: 'bg-teal-50 text-teal-600'
  }
}

function formatDetails(details) {
  if (typeof details === 'string') {
    return details
  }

  return 'Application activity recorded.'
}

export default function RecentActivity({
  auditLogs,
  patients,
  documents
}) {
  const patientEvents = patients
    .filter(patient => patient.created_at)
    .map(patient => ({
      id: `patient-${patient.id}`,
      action: 'PATIENT_REGISTERED',
      details:
        `${patient.name} (${patient.patient_code})`,
      timestamp: patient.created_at
    }))

  const dischargeEvents = documents.flatMap(
    document => {
      const events = [
        {
          id: `draft-${document.id}`,
          action: 'DISCHARGE_CREATED',
          details:
            document.patient_snapshot.name,
          timestamp: document.created_at
        }
      ]

      if (document.submitted_at) {
        events.push({
          id: `submitted-${document.id}`,
          action: 'DISCHARGE_SUBMITTED',
          details:
            document.patient_snapshot.name,
          timestamp: document.submitted_at
        })
      }

      if (document.reviewed_at) {
        events.push({
          id: `reviewed-${document.id}`,
          action: 'DISCHARGE_REVIEWED',
          details:
            document.patient_snapshot.name,
          timestamp: document.reviewed_at
        })
      }

      return events
    }
  )

  const activities = [
    ...auditLogs,
    ...patientEvents,
    ...dischargeEvents
  ]
    .filter(activity => activity.timestamp)
    .sort(
      (a, b) =>
        new Date(b.timestamp) -
        new Date(a.timestamp)
    )
    .slice(0, 8)

  return (
    <section className="rounded-xl
      border border-slate-200 bg-white
      p-5 shadow-sm">

      <div className="flex items-center gap-3">

        <History
          size={21}
          className="text-primary"
        />

        <div>
          <h2 className="font-semibold">
            Recent Activity
          </h2>

          <p className="mt-1 text-xs
            text-slate-500">
            Latest application events
          </p>
        </div>

      </div>

      {!activities.length ? (
        <div className="py-12 text-center
          text-sm text-slate-500">

          No recent activity recorded.

        </div>
      ) : (
        <div className="mt-5 divide-y
          divide-slate-100">

          {activities.map(activity => {
            const config =
              actionConfig[activity.action] || {
                label: activity.action,
                icon: History,
                style: 'bg-slate-100 text-slate-600'
              }

            const Icon = config.icon

            return (
              <div
                key={activity.id}
                className="flex items-start
                  gap-3 py-4"
              >

                <div className={`shrink-0
                  rounded-lg p-2.5
                  ${config.style}`}>

                  <Icon size={19} />

                </div>

                <div className="min-w-0 flex-1">

                  <p className="text-sm font-medium">
                    {config.label}
                  </p>

                  <p className="mt-1 break-words
                    text-xs text-slate-500">

                    {formatDetails(activity.details)}

                  </p>

                </div>

                <span className="max-w-28
                  text-right text-xs text-slate-400">

                  {formatTaskDate(activity.timestamp)}

                </span>

              </div>
            )
          })}

        </div>
      )}

    </section>
  )
}
