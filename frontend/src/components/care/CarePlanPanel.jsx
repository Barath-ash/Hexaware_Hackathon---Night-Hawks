
import { useState } from 'react'

import {
  PhoneCall,
  Pill,
  House,
  CalendarDays,
  BookOpen,
  ClipboardCheck,
  Sparkles,
  Send,
  Clock,
  History
} from 'lucide-react'

import useCare from '../../hooks/useCare'

import {
  interventionCatalog,
  getIntervention
} from '../../data/interventions'

import { isPlanCurrent } from '../../utils/care'

const icons = {
  phone: PhoneCall,
  pill: Pill,
  home: House,
  calendar: CalendarDays,
  book: BookOpen,
  clipboard: ClipboardCheck
}

const statusStyles = {
  Pending: 'bg-amber-50 text-amber-700',
  Approved: 'bg-green-50 text-green-700',
  Modified: 'bg-blue-50 text-blue-700',
  Rejected: 'bg-red-50 text-red-700'
}

export default function CarePlanPanel({ patient }) {
  const {
    submitPlan,
    getPatientPlans,
    getPlanReview,
    demoRole,

    storageError
  } = useCare()

  const [selected, setSelected] = useState([])
  const [rationale, setRationale] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const plans = getPatientPlans(patient.id)

  const activePlan = plans.find(
    plan =>
      ['Pending', 'Approved', 'Modified']
        .includes(plan.status) &&
      isPlanCurrent(plan, patient)
  )

  function toggleIntervention(id) {
    setSelected(previous =>
      previous.includes(id)
        ? previous.filter(item => item !== id)
        : [...previous, id]
    )
  }

  function handleSubmit(event) {
    event.preventDefault()

    setError('')
    setMessage('')

    try {
      submitPlan({
        patientId: patient.id,
        interventionIds: selected,
        rationale
      })

      setSelected([])
      setRationale('')

      setMessage(
        'Care plan submitted for clinician review.'
      )
    } catch (error) {
      setError(error.message)
    }
  }

  return (
    <div className="space-y-6">

      <section className="rounded-xl border
        border-slate-200 bg-white p-6">

        <div className="flex flex-wrap items-center
          justify-between gap-4">

          <div>
            <h2 className="text-xl font-semibold">
              Care Coordination Plan
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Propose and review post-discharge
              care interventions.
            </p>
          </div>

          <button
            disabled
            className="flex items-center gap-2
              rounded-lg bg-primary px-4 py-3
              text-sm text-white disabled:opacity-50"
          >
            <Sparkles size={18} />
            Generate AI Recommendations
          </button>

        </div>

        <div className="mt-5 rounded-lg
          bg-amber-50 p-4 text-sm text-amber-800">

          AI recommendations are pending integration.
          Manual intervention selection is available
          for workflow testing with synthetic patients.

        </div>

        <label className="mt-4 flex flex-wrap
          items-center gap-3 text-sm">

          <span className="font-medium">
            Authenticated Role
          </span>

          <select
            value={demoRole}
            disabled
            className="rounded-lg border
              border-slate-300 px-3 py-2"
          >
            <option value="coordinator">
              Care Coordinator
            </option>

            <option value="clinician">
              Clinician
            </option>
          </select>

          <span className="text-xs text-slate-500">
            Role assigned through Supabase authentication
          </span>

        </label>

      </section>

      {storageError && (
        <div role="alert" className="rounded-lg
          bg-red-50 p-4 text-sm text-red-700">
          Browser storage is unavailable.
          Changes may not persist after refresh.
        </div>
      )}

      {error && (
        <div role="alert" className="rounded-lg
          bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      {message && (
        <div role="status" className="rounded-lg
          bg-green-50 p-4 text-sm text-green-700">
          {message}
        </div>
      )}

      {!activePlan ? (
        <form
          onSubmit={handleSubmit}
          className="space-y-6"
        >

          <section className="rounded-xl border
            border-slate-200 bg-white p-6">

            <h3 className="font-semibold">
              Available Interventions
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Select activities to propose for review.
            </p>

            <div className="mt-5 grid gap-4
              md:grid-cols-2">

              {interventionCatalog.map(item => {
                const Icon = icons[item.icon]

                const checked =
                  selected.includes(item.id)

                return (
                  <label
                    key={item.id}
                    className={`flex cursor-pointer
                      items-start gap-4 rounded-xl
                      border p-4 transition-colors
                      ${checked
                        ? 'border-teal-500 bg-teal-50'
                        : 'border-slate-200 hover:bg-slate-50'
                      }`}
                  >

                    <div className="rounded-lg
                      bg-white p-3 text-primary">

                      <Icon size={22} />

                    </div>

                    <div className="flex-1">

                      <p className="text-xs
                        font-medium text-primary">
                        {item.category}
                      </p>

                      <h4 className="mt-1 font-medium">
                        {item.name}
                      </h4>

                      <p className="mt-2 text-xs
                        leading-relaxed text-slate-500">
                        {item.description}
                      </p>

                    </div>

                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        toggleIntervention(item.id)
                      }
                      disabled={demoRole !== 'coordinator'}
                      className="mt-1 h-4 w-4 accent-teal-600"
                    />

                  </label>
                )
              })}

            </div>

          </section>

          <section className="rounded-xl border
            border-slate-200 bg-white p-6">

            <label className="font-semibold">
              Care Plan Rationale

              <textarea
                value={rationale}
                onChange={e =>
                  setRationale(e.target.value)
                }
                rows={4}
                maxLength={2000}
                required
                placeholder="Explain why the selected interventions are proposed..."
                className="mt-3 w-full rounded-lg
                  border border-slate-300 p-3
                  text-sm font-normal outline-none
                  focus:border-primary"
              />

            </label>

            <div className="mt-4 flex flex-wrap
              items-center justify-between gap-3">

              <p className="text-sm text-slate-500">
                {selected.length} interventions selected
              </p>

              <button
                type="submit"
                disabled={
                  !selected.length ||
                  !rationale.trim() ||
                  demoRole !== 'coordinator'
                }
                className="flex items-center gap-2
                  rounded-lg bg-primary px-5 py-3
                  text-sm font-medium text-white
                  disabled:opacity-50"
              >
                <Send size={16} />
                Submit for Clinical Review
              </button>

            </div>

          </section>

        </form>
      ) : (
        <div className="flex items-start gap-3
          rounded-lg border border-teal-200
          bg-teal-50 p-4 text-sm text-teal-800">

          <Clock size={20} className="shrink-0" />

          <p>
            This patient already has a current care
            plan with status: {activePlan.status}.
            View its details below.
          </p>

        </div>
      )}

      <section className="rounded-xl border
        border-slate-200 bg-white p-6">

        <div className="flex items-center gap-2">
          <History size={20} className="text-primary" />
          <h3 className="font-semibold">
            Care Plan History
          </h3>
        </div>

        {!plans.length ? (
          <p className="py-10 text-center
            text-sm text-slate-500">
            No care plans have been submitted.
          </p>
        ) : (
          <div className="mt-5 space-y-4">

            {plans.map(plan => {
              const review = getPlanReview(plan.id)

              const current =
                isPlanCurrent(plan, patient)

              return (
                <div
                  key={plan.id}
                  className="rounded-lg border
                    border-slate-200 p-4"
                >

                  <div className="flex flex-wrap
                    items-center justify-between gap-3">

                    <p className="text-sm font-medium">
                      {new Date(
                        plan.created_at
                      ).toLocaleString()}
                    </p>

                    <span className={`rounded-full
                      px-3 py-1 text-xs font-medium
                      ${statusStyles[plan.status]}`}>
                      {plan.status}
                    </span>

                  </div>

                  {!current && (
                    <p className="mt-2 text-xs
                      text-amber-700">
                      Outdated patient information —
                      requires a new care plan.
                    </p>
                  )}

                  <p className="mt-2 text-xs
                    text-slate-500">
                    Source: {plan.source}
                  </p>

                  <p className="mt-3 text-sm">
                    {plan.rationale}
                  </p>

                  <div className="mt-3 flex
                    flex-wrap gap-2">

                    {plan.intervention_ids.map(id => (
                      <span
                        key={id}
                        className="rounded-lg
                          bg-slate-100 px-3 py-2 text-xs"
                      >
                        {getIntervention(id)?.name}
                      </span>
                    ))}

                  </div>

                  {review && (
                    <div className="mt-4 border-t
                      border-slate-200 pt-4">

                      <p className="text-sm font-medium">
                        Review: {review.decision}
                      </p>

                      <p className="mt-1 text-xs
                        text-slate-500">
                        Reviewed by {review.reviewer}
                      </p>

                      <p className="mt-2 text-sm
                        text-slate-600">
                        {review.notes}
                      </p>

                      <p className="mt-3 text-xs
                        font-medium text-slate-500">
                        Approved interventions
                      </p>

                      <div className="mt-2 flex
                        flex-wrap gap-2">

                        {review.approved_intervention_ids
                          .map(id => (
                            <span
                              key={id}
                              className="rounded-lg
                                bg-green-50 px-3 py-2
                                text-xs text-green-700"
                            >
                              {getIntervention(id)?.name}
                            </span>
                          ))}

                        {!review.approved_intervention_ids
                          .length && (
                          <span className="text-xs
                            text-slate-500">
                            None
                          </span>
                        )}

                      </div>

                    </div>
                  )}

                </div>
              )
            })}

          </div>
        )}

      </section>

    </div>
  )
}
