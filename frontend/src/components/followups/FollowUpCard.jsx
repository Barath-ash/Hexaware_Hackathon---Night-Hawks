
import { useState } from 'react'
import { Link } from 'react-router-dom'

import {
  PhoneCall,
  Pill,
  House,
  CalendarDays,
  BookOpen,
  ClipboardCheck,
  UserRound,
  Clock,
  CheckCircle,
  History,
  ChevronDown,
  ExternalLink
} from 'lucide-react'

import useCare from '../../hooks/useCare'

import {
  getIntervention
} from '../../data/interventions'

import {
  formatTaskDate
} from '../../utils/followups'

import TaskStatusBadge from './TaskStatusBadge'

const icons = {
  phone: PhoneCall,
  pill: Pill,
  home: House,
  calendar: CalendarDays,
  book: BookOpen,
  clipboard: ClipboardCheck
}

const activityLabels = {
  FOLLOW_UP_CREATED: 'Follow-up Created',
  FOLLOW_UP_SCHEDULED: 'Follow-up Scheduled',
  FOLLOW_UP_COMPLETED: 'Follow-up Completed'
}

function Detail({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3">

      <Icon
        size={17}
        className="mt-1 shrink-0 text-slate-400"
      />

      <div>
        <p className="text-xs text-slate-500">
          {label}
        </p>

        <p className="mt-1 text-sm font-medium">
          {value}
        </p>
      </div>

    </div>
  )
}

export default function FollowUpCard({
  task,
  onSchedule,
  onComplete
}) {
  const {
    demoRole,
    getTaskHistory
  } = useCare()

  const [showHistory, setShowHistory] =
    useState(false)

  const intervention =
    getIntervention(task.intervention_id)

  const Icon =
    icons[intervention?.icon] || ClipboardCheck

  const history = getTaskHistory(task.id)

  const completed =
    task.display_status === 'Completed'

  const blocked =
    task.display_status === 'Blocked'

  const canManage =
    demoRole === 'coordinator' &&
    !completed &&
    !blocked

  return (
    <article className="overflow-hidden
      rounded-xl border border-slate-200
      bg-white shadow-sm">

      <div className="flex flex-wrap items-start
        justify-between gap-4 p-5">

        <div className="flex items-start gap-3">

          <div className="rounded-xl
            bg-teal-50 p-3 text-primary">

            <Icon size={25} />

          </div>

          <div>
            <h3 className="font-semibold">
              {intervention?.name ||
                'Unknown Intervention'}
            </h3>

            <Link
              to={`/patients/${task.patient_id}?tab=care-plan`}
              className="mt-1 inline-flex items-center
                gap-1 text-sm text-primary
                hover:underline"
            >
              {task.patient_name}
              <ExternalLink size={12} />
            </Link>

            <p className="mt-1 text-xs
              text-slate-500">
              {task.patient_code}
            </p>
          </div>

        </div>

        <TaskStatusBadge
          status={task.display_status}
        />

      </div>

      <div className="grid gap-5 border-t
        border-slate-100 p-5 sm:grid-cols-2">

        <Detail
          icon={UserRound}
          label="Assigned To"
          value={task.assigned_to || 'Unassigned'}
        />

        <Detail
          icon={CalendarDays}
          label="Scheduled Date"
          value={formatTaskDate(task.scheduled_at)}
        />

        <Detail
          icon={Clock}
          label="Due Date"
          value={formatTaskDate(task.due_at)}
        />

        <Detail
          icon={CheckCircle}
          label="Completed At"
          value={formatTaskDate(task.completed_at)}
        />

      </div>

      {task.scheduling_notes && (
        <div className="mx-5 mb-4 rounded-lg
          bg-slate-50 p-3">

          <p className="text-xs font-medium
            text-slate-500">
            Scheduling Notes
          </p>

          <p className="mt-2 whitespace-pre-wrap
            text-sm text-slate-600">
            {task.scheduling_notes}
          </p>

        </div>
      )}

      {completed && (
        <div className="mx-5 mb-4 rounded-lg
          border border-green-200 bg-green-50 p-4">

          <p className="text-sm font-semibold
            text-green-700">
            Completion Notes
          </p>

          <p className="mt-2 whitespace-pre-wrap
            text-sm text-green-800">
            {task.notes}
          </p>

        </div>
      )}

      {blocked && (
        <div className="mx-5 mb-4 rounded-lg
          bg-amber-50 p-3 text-xs
          text-amber-800">

          This task belongs to an outdated care plan.
          Further activity requires a new clinical
          review.

        </div>
      )}

      <div className="flex flex-wrap items-center
        justify-between gap-3 border-t
        border-slate-100 p-4">

        <button
          onClick={() =>
            setShowHistory(previous => !previous)
          }
          aria-expanded={showHistory}
          className="flex items-center gap-2
            text-xs font-medium text-slate-500"
        >
          <History size={16} />

          Activity History

          <ChevronDown
            size={15}
            className={showHistory ? 'rotate-180' : ''}
          />
        </button>

        <div className="flex flex-wrap gap-2">

          {canManage && (
            <button
              onClick={() => onSchedule(task)}
              className="flex items-center gap-2
                rounded-lg border border-slate-300
                px-3 py-2 text-xs font-medium
                text-slate-600 hover:bg-slate-50"
            >
              <CalendarDays size={15} />

              {task.status === 'Scheduled'
                ? 'Reschedule'
                : 'Schedule'}
            </button>
          )}

          {canManage && task.status === 'Scheduled' && (
            <button
              onClick={() => onComplete(task)}
              className="flex items-center gap-2
                rounded-lg bg-primary px-3 py-2
                text-xs font-medium text-white
                hover:bg-primary-dark"
            >
              <CheckCircle size={15} />
              Complete
            </button>
          )}

        </div>

      </div>

      {showHistory && (
        <div className="space-y-4 border-t
          border-slate-200 bg-slate-50 p-5">

          {!history.length && (
            <p className="text-xs text-slate-500">
              No activity history available.
            </p>
          )}

          {history.map(log => (
            <div
              key={log.id}
              className="flex items-start gap-3"
            >

              <span className="mt-1.5 h-2 w-2
                shrink-0 rounded-full bg-primary"
              />

              <div>
                <p className="text-sm font-medium">
                  {activityLabels[log.action] ||
                    log.action}
                </p>

                <p className="mt-1 text-xs
                  text-slate-500">
                  {log.details}
                </p>

                <p className="mt-1 text-xs
                  text-slate-400">
                  {formatTaskDate(log.timestamp)}
                </p>
              </div>

            </div>
          ))}

        </div>
      )}

    </article>
  )
}
