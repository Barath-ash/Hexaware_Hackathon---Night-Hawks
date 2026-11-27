
import { useState } from 'react'
import { Link } from 'react-router-dom'

import {
  ClipboardCheck,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Search
} from 'lucide-react'

import useCare from '../hooks/useCare'
import usePatients from '../hooks/usePatients'

import StatCard from '../components/common/StatCard'
import ReviewCard from '../components/reviews/ReviewCard'

import { isPlanCurrent } from '../utils/care'

import {
  getIntervention
} from '../data/interventions'

import {
  hasAssessment
} from '../utils/risk'

export default function Reviews() {
  const {
    plans,
    reviews,
    tasks,
    demoRole,

    storageError
  } = useCare()

  const {
    patients,
    getPatient
  } = usePatients()

  const [tab, setTab] = useState('Pending')
  const [search, setSearch] = useState('')

  const pending = plans.filter(
    plan =>
      plan.status === 'Pending' &&
      isPlanCurrent(
        plan,
        getPatient(plan.patient_id)
      )
  )

  const outdated = plans.filter(
    plan =>
      plan.status === 'Pending' &&
      !isPlanCurrent(
        plan,
        getPatient(plan.patient_id)
      )
  )

  const approved = reviews.filter(
    review =>
      ['Approved', 'Modified']
        .includes(review.decision)
  )

  const rejected = reviews.filter(
    review => review.decision === 'Rejected'
  )

  const highRiskPatients = patients.filter(
    patient =>
      hasAssessment(patient) &&
      patient.risk_level === 'High' &&
      !reviews.some(
        review =>
          review.patient_id === patient.id &&
          review.assessment_id === patient.assessment_id &&
          Boolean(patient.assessment_id)
      )
  )

  const query = search.trim().toLowerCase()

  function matchesSearch(plan) {
    return (
      plan.patient_name.toLowerCase().includes(query) ||
      plan.patient_code.toLowerCase().includes(query)
    )
  }

  const visiblePending =
    pending.filter(matchesSearch)

  const visibleHistory = [...reviews]
    .reverse()
    .filter(review => {
      const plan = plans.find(
        item => item.id === review.plan_id
      )

      return plan && matchesSearch(plan)
    })

  return (
    <div className="space-y-6">

      <div className="flex flex-wrap
        items-center justify-between gap-4">

        <div>
          <h1 className="text-2xl font-bold lg:text-3xl">
            Clinical Review
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Human oversight of proposed care plans.
          </p>
        </div>

        <select
          value={demoRole}
          disabled
          aria-label="Authenticated user role"
          className="rounded-lg border
            border-slate-300 bg-white px-4 py-3
            text-sm"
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
        border-amber-200 bg-amber-50
        p-4 text-sm text-amber-800">

        Frontend workflow simulation.
        Staff roles are authenticated through Supabase.
        Only synthetic patient records may be used.

      </div>

      {storageError && (
        <div role="alert" className="rounded-lg
          bg-red-50 p-3 text-sm text-red-700">
          Review changes may not persist after refresh.
        </div>
      )}

      <div className="grid gap-4
        sm:grid-cols-2 xl:grid-cols-4">

        <StatCard
          title="Pending Reviews"
          value={pending.length}
          icon={Clock}
          variant="amber"
          description="Awaiting clinician decision"
        />

        <StatCard
          title="Approved Plans"
          value={approved.length}
          icon={CheckCircle}
          variant="green"
          description="Includes modified approvals"
        />

        <StatCard
          title="Rejected Plans"
          value={rejected.length}
          icon={XCircle}
          variant="red"
          description="Declined intervention plans"
        />

        <StatCard
          title="Tasks Created"
          value={tasks.length}
          icon={ClipboardCheck}
          variant="teal"
          description="Generated from approved plans"
        />

      </div>

      {highRiskPatients.length > 0 && (
        <section className="rounded-xl border
          border-red-200 bg-red-50 p-5">

          <div className="flex items-center gap-2
            font-semibold text-red-700">

            <AlertTriangle size={20} />
            High-Risk Assessments Requiring Review

          </div>

          <div className="mt-3 space-y-2">

            {highRiskPatients.map(patient => (
              <Link
                key={patient.id}
                to={`/patients/${patient.id}?tab=risk`}
                className="block rounded-lg bg-white
                  p-3 text-sm text-red-700"
              >
                {patient.name} — {patient.patient_code}
              </Link>
            ))}

          </div>

        </section>
      )}

      {outdated.length > 0 && (
        <div className="rounded-lg border
          border-amber-200 bg-amber-50
          p-4 text-sm text-amber-800">

          {outdated.length} outdated pending plan(s)
          require replacement because patient
          information or assessments have changed.

        </div>
      )}

      <section className="rounded-xl border
        border-slate-200 bg-white p-4">

        <div className="flex flex-wrap
          items-center justify-between gap-4">

          <div className="flex gap-2">

            {['Pending', 'History'].map(item => (
              <button
                key={item}
                onClick={() => setTab(item)}
                className={`rounded-lg px-4 py-2.5
                  text-sm font-medium
                  ${tab === item
                    ? 'bg-teal-50 text-primary'
                    : 'text-slate-500 hover:bg-slate-50'
                  }`}
              >
                {item === 'Pending'
                  ? `Pending (${pending.length})`
                  : `Review History (${reviews.length})`}
              </button>
            ))}

          </div>

          <div className="relative">

            <Search
              size={17}
              className="absolute left-3 top-3
                text-slate-400"
            />

            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search patients..."
              aria-label="Search reviews"
              className="rounded-lg border
                border-slate-300 py-2.5
                pl-10 pr-3 text-sm"
            />

          </div>

        </div>

      </section>

      {tab === 'Pending' && (
        <div className="space-y-5">

          {visiblePending.length === 0 ? (
            <div className="flex min-h-64
              flex-col items-center justify-center
              rounded-xl border border-slate-200
              bg-white p-6 text-center">

              <ClipboardCheck
                size={44}
                className="text-slate-300"
              />

              <h3 className="mt-4 font-semibold">
                No Pending Care Plans
              </h3>

              <p className="mt-2 text-sm
                text-slate-500">
                Submit a care plan from a patient's
                Care Plan tab to begin.
              </p>

              <Link
                to="/patients"
                className="mt-4 text-sm
                  font-medium text-primary"
              >
                Go to Patient Management
              </Link>

            </div>
          ) : (
            visiblePending.map(plan => (
              <ReviewCard
                key={plan.id}
                plan={plan}
                patient={getPatient(plan.patient_id)}
              />
            ))
          )}

        </div>
      )}

      {tab === 'History' && (
        <section className="space-y-4">

          {!visibleHistory.length && (
            <div className="rounded-xl border
              border-slate-200 bg-white
              p-10 text-center text-sm
              text-slate-500">
              No matching review history.
            </div>
          )}

          {visibleHistory.map(review => {
            const plan = plans.find(
              item => item.id === review.plan_id
            )

            return (
              <article
                key={review.id}
                className="rounded-xl border
                  border-slate-200 bg-white p-5"
              >

                <div className="flex flex-wrap
                  items-center justify-between gap-3">

                  <div>
                    <h3 className="font-semibold">
                      {plan?.patient_name}
                    </h3>

                    <p className="mt-1 text-xs
                      text-slate-500">
                      {plan?.patient_code}
                    </p>
                  </div>

                  <span className={`rounded-full
                    px-3 py-1 text-xs font-medium
                    ${review.decision === 'Rejected'
                      ? 'bg-red-50 text-red-700'
                      : 'bg-green-50 text-green-700'
                    }`}>
                    {review.decision}
                  </span>

                </div>

                <p className="mt-4 text-sm">
                  {review.notes}
                </p>

                <p className="mt-3 text-xs
                  text-slate-500">

                  Reviewed by {review.reviewer}
                  {' · '}
                  {new Date(
                    review.reviewed_at
                  ).toLocaleString()}

                </p>

                <div className="mt-4 flex
                  flex-wrap gap-2">

                  {review.approved_intervention_ids
                    .map(id => (
                      <span
                        key={id}
                        className="rounded-lg
                          bg-teal-50 px-3 py-2
                          text-xs text-teal-700"
                      >
                        {getIntervention(id)?.name}
                      </span>
                    ))}

                </div>

              </article>
            )
          })}

        </section>
      )}

    </div>
  )
}
