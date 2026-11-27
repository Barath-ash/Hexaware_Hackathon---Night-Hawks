
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'

import {
  Clock,
  CalendarDays,
  CheckCircle,
  AlertTriangle,
  CalendarCheck,
  Search,
  FilterX,
  ShieldAlert
} from 'lucide-react'

import useCare from '../hooks/useCare'

import StatCard from '../components/common/StatCard'

import FollowUpCard from
  '../components/followups/FollowUpCard'

import FollowUpForm from
  '../components/followups/FollowUpForm'

import {
  interventionCatalog,
  getIntervention
} from '../data/interventions'

import {
  getTaskStatus,
  getFollowUpSummary,
  sortFollowUps
} from '../utils/followups'

export default function FollowUps() {
  const {
    tasks,
    demoRole,

    isTaskCurrent,
    storageError
  } = useCare()

  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('All')
  const [intervention, setIntervention] = useState('All')

  const [activeTask, setActiveTask] = useState(null)
  const [formMode, setFormMode] = useState('schedule')

  const [now, setNow] = useState(Date.now)

  useEffect(() => {
    const interval = setInterval(() => {
      setNow(Date.now())
    }, 30000)

    return () => clearInterval(interval)
  }, [])

  const enrichedTasks = tasks.map(task => ({
    ...task,

    display_status: getTaskStatus(
      task,
      isTaskCurrent(task),
      now
    )
  }))

  const summary = getFollowUpSummary(enrichedTasks)

  const query = search.trim().toLowerCase()

  const filteredTasks = sortFollowUps(
    enrichedTasks.filter(task => {
      const interventionName =
        getIntervention(task.intervention_id)?.name || ''

      const matchesSearch = [
        task.patient_name,
        task.patient_code,
        task.assigned_to,
        interventionName
      ].some(value =>
        String(value || '')
          .toLowerCase()
          .includes(query)
      )

      const matchesStatus =
        status === 'All' ||
        task.display_status === status

      const matchesIntervention =
        intervention === 'All' ||
        task.intervention_id === intervention

      return (
        matchesSearch &&
        matchesStatus &&
        matchesIntervention
      )
    })
  )

  function openSchedule(task) {
    setFormMode('schedule')
    setActiveTask(task)
  }

  function openComplete(task) {
    setFormMode('complete')
    setActiveTask(task)
  }

  function clearFilters() {
    setSearch('')
    setStatus('All')
    setIntervention('All')
  }

  return (
    <div className="space-y-6">

      <div className="flex flex-wrap items-center
        justify-between gap-4">

        <div>
          <h1 className="text-2xl font-bold
            lg:text-3xl">
            Follow-up Management
          </h1>

          <p className="mt-2 text-sm
            text-slate-500">
            Schedule, coordinate and track approved
            post-discharge care activities.
          </p>
        </div>

        <select
          value={demoRole}
          disabled
          aria-label="Authenticated user role"
          className="rounded-lg border
            border-slate-300 bg-white
            px-4 py-3 text-sm"
        >
          <option value="coordinator">
            Demo Care Coordinator
          </option>

          <option value="clinician">
            Demo Clinician
          </option>
        </select>

      </div>

      <div className="rounded-lg border
        border-teal-200 bg-teal-50
        p-4 text-sm text-teal-800">

        Follow-up activities are created only from
        approved intervention plans. This workspace
        currently uses synthetic browser records and
        authenticated staff roles.

      </div>

      {storageError && (
        <div role="alert" className="rounded-lg
          bg-red-50 p-4 text-sm text-red-700">
          Browser storage is unavailable.
          Recent changes may not persist.
        </div>
      )}

      {demoRole !== 'coordinator' && (
        <div className="rounded-lg bg-amber-50
          p-4 text-sm text-amber-800">

          You are viewing tasks as a clinician.
          Sign in as a Care Coordinator to schedule
          or complete activities.

        </div>
      )}

      <div className="grid gap-5
        sm:grid-cols-2 xl:grid-cols-4">

        <StatCard
          title="Pending Tasks"
          value={summary.pending}
          icon={Clock}
          variant="amber"
          description="Awaiting scheduling"
        />

        <StatCard
          title="Scheduled Tasks"
          value={summary.scheduled}
          icon={CalendarDays}
          variant="blue"
          description="Upcoming care activities"
        />

        <StatCard
          title="Completed Tasks"
          value={summary.completed}
          icon={CheckCircle}
          variant="green"
          description="Activities completed"
        />

        <StatCard
          title="Overdue Tasks"
          value={summary.overdue}
          icon={AlertTriangle}
          variant="red"
          description="Past the assigned due date"
        />

      </div>

      {summary.blocked > 0 && (
        <div className="flex items-start gap-3
          rounded-lg border border-amber-200
          bg-amber-50 p-4 text-sm text-amber-800">

          <ShieldAlert size={22} className="shrink-0" />

          <div>
            <p className="font-medium">
              {summary.blocked} Blocked Follow-up Tasks
            </p>

            <p className="mt-1">
              These tasks are linked to outdated
              patient information or care plans
              and cannot be executed.
            </p>
          </div>

        </div>
      )}

      <section className="rounded-xl border
        border-slate-200 bg-white p-5">

        <div className="flex flex-wrap items-center
          justify-between gap-3">

          <div>
            <h2 className="font-semibold">
              Follow-up Task Queue
            </h2>

            <p className="mt-1 text-xs
              text-slate-500">
              {filteredTasks.length} of {tasks.length}
              {' '}activities
            </p>
          </div>

          <button
            onClick={clearFilters}
            className="flex items-center gap-2
              text-sm text-slate-500
              hover:text-primary"
          >
            <FilterX size={17} />
            Reset Filters
          </button>

        </div>

        <div className="mt-5 flex flex-wrap gap-3">

          <div className="relative min-w-48 flex-1">

            <Search
              size={18}
              className="absolute left-3 top-3
                text-slate-400"
            />

            <input
              value={search}
              onChange={event =>
                setSearch(event.target.value)
              }
              placeholder="Search patient, task or assignee..."
              aria-label="Search follow-up tasks"
              className="w-full rounded-lg border
                border-slate-300 py-2.5
                pl-10 pr-4 text-sm outline-none
                focus:border-primary"
            />

          </div>

          <select
            value={intervention}
            onChange={event =>
              setIntervention(event.target.value)
            }
            aria-label="Filter by intervention"
            className="rounded-lg border
              border-slate-300 bg-white
              px-4 py-2.5 text-sm"
          >
            <option value="All">
              All Interventions
            </option>

            {interventionCatalog.map(item => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}

          </select>

        </div>

        <div className="mt-4 flex flex-wrap gap-2">

          {[
            ['All', summary.total],
            ['Pending', summary.pending],
            ['Scheduled', summary.scheduled],
            ['Completed', summary.completed],
            ['Overdue', summary.overdue],
            ['Blocked', summary.blocked]
          ].map(([item, count]) => (
            <button
              key={item}
              onClick={() => setStatus(item)}
              className={`rounded-lg px-4 py-2
                text-xs font-medium
                ${status === item
                  ? 'bg-primary text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
            >
              {item} ({count})
            </button>
          ))}

        </div>

      </section>

      {!filteredTasks.length ? (
        <div className="flex min-h-72 flex-col
          items-center justify-center rounded-xl
          border border-slate-200 bg-white
          p-8 text-center">

          <CalendarCheck
            size={48}
            className="text-slate-300"
          />

          <h3 className="mt-4 font-semibold">
            {tasks.length
              ? 'No Matching Follow-ups'
              : 'No Follow-up Tasks Yet'}
          </h3>

          <p className="mt-2 max-w-sm
            text-sm text-slate-500">
            {tasks.length
              ? 'Try changing your search or filters.'
              : 'Follow-up tasks will appear after a clinician approves an intervention plan.'}
          </p>

          {!tasks.length && (
            <Link
              to="/reviews"
              className="mt-5 rounded-lg
                bg-primary px-5 py-2.5
                text-sm font-medium text-white"
            >
              Go to Clinical Review
            </Link>
          )}

        </div>
      ) : (
        <div className="grid gap-5
          xl:grid-cols-2">

          {filteredTasks.map(task => (
            <FollowUpCard
              key={task.id}
              task={task}
              onSchedule={openSchedule}
              onComplete={openComplete}
            />
          ))}

        </div>
      )}

      {activeTask && (
        <FollowUpForm
          key={`${activeTask.id}-${formMode}`}
          task={activeTask}
          mode={formMode}
          onClose={() => setActiveTask(null)}
        />
      )}

    </div>
  )
}
