
import { useState } from 'react'
import { Link } from 'react-router-dom'

import {
  CheckCircle,
  XCircle,
  Pencil,
  UserRound,
  ExternalLink
} from 'lucide-react'

import useCare from '../../hooks/useCare'
import RiskBadge from '../common/RiskBadge'

import {
  interventionCatalog
} from '../../data/interventions'

import {
  formatRiskScore
} from '../../utils/risk'

import {
  isPlanCurrent
} from '../../utils/care'

export default function ReviewCard({
  plan,
  patient
}) {
  const {
    submitReview,
    demoRole
  } = useCare()

  const [selected, setSelected] = useState(
    plan.intervention_ids
  )

  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')

  const current = isPlanCurrent(plan, patient)

  const unchanged =
    selected.length === plan.intervention_ids.length &&
    selected.every(
      id => plan.intervention_ids.includes(id)
    )

  const canReview =
    demoRole === 'clinician' &&
    current &&
    Boolean(notes.trim())

  function toggle(id) {
    setSelected(previous =>
      previous.includes(id)
        ? previous.filter(item => item !== id)
        : [...previous, id]
    )
  }

  function handleDecision(decision) {
    setError('')

    try {
      submitReview({
        planId: plan.id,
        decision,
        approvedIds: selected,
        notes
      })
    } catch (error) {
      setError(error.message)
    }
  }

  return (
    <article className="rounded-xl border
      border-slate-200 bg-white shadow-sm">

      <div className="flex flex-wrap items-center
        justify-between gap-4 border-b
        border-slate-200 p-5">

        <div className="flex items-center gap-3">

          <div className="rounded-full
            bg-teal-50 p-3 text-primary">
            <UserRound size={24} />
          </div>

          <div>
            <h3 className="font-semibold">
              {plan.patient_name}
            </h3>

            <p className="mt-1 text-xs text-slate-500">
              {plan.patient_code} · {patient?.department}
            </p>
          </div>

        </div>

        <RiskBadge level={patient?.risk_level} />

      </div>

      <div className="space-y-5 p-5">

        {!current && (
          <div className="rounded-lg bg-red-50
            p-3 text-sm text-red-700">

            Patient information has changed.
            This plan is outdated and cannot be reviewed.

          </div>
        )}

        <div className="grid gap-3 sm:grid-cols-3">

          <div className="rounded-lg bg-slate-50 p-3">
            <p className="text-xs text-slate-500">
              Risk Score
            </p>

            <p className="mt-1 font-semibold">
              {formatRiskScore(patient?.risk_score)}
            </p>
          </div>

          <div className="rounded-lg bg-slate-50 p-3">
            <p className="text-xs text-slate-500">
              Recommendation Source
            </p>

            <p className="mt-1 font-semibold">
              {plan.source}
            </p>
          </div>

          <div className="rounded-lg bg-slate-50 p-3">
            <p className="text-xs text-slate-500">
              Proposed Interventions
            </p>

            <p className="mt-1 font-semibold">
              {plan.intervention_ids.length}
            </p>
          </div>

        </div>

        <Link
          to={`/patients/${plan.patient_id}?tab=risk`}
          className="inline-flex items-center
            gap-2 text-sm font-medium text-primary"
        >
          View Patient Risk Assessment
          <ExternalLink size={15} />
        </Link>

        <div className="rounded-lg
          bg-slate-50 p-4">

          <h4 className="text-sm font-semibold">
            Proposed Plan Rationale
          </h4>

          <p className="mt-2 whitespace-pre-wrap
            text-sm text-slate-600">
            {plan.rationale}
          </p>

        </div>

        <div>

          <h4 className="font-semibold">
            Review Interventions
          </h4>

          <p className="mt-1 text-xs text-slate-500">
            Select the activities that should be approved.
          </p>

          <div className="mt-4 space-y-3">

            {interventionCatalog.map(item => {
              const proposed =
                plan.intervention_ids.includes(item.id)

              return (
                <label
                  key={item.id}
                  className="flex items-start gap-3
                    rounded-lg border
                    border-slate-200 p-4"
                >

                  <input
                    type="checkbox"
                    checked={selected.includes(item.id)}
                    onChange={() => toggle(item.id)}
                    disabled={
                      demoRole !== 'clinician' ||
                      !current
                    }
                    className="mt-1 h-4 w-4 accent-teal-600"
                  />

                  <div className="flex-1">

                    <div className="flex flex-wrap
                      items-center gap-2">

                      <p className="text-sm font-medium">
                        {item.name}
                      </p>

                      {proposed && (
                        <span className="rounded-full
                          bg-teal-50 px-2 py-1 text-xs
                          text-teal-700">
                          Proposed
                        </span>
                      )}

                    </div>

                    <p className="mt-1 text-xs
                      text-slate-500">
                      {item.description}
                    </p>

                  </div>

                </label>
              )
            })}

          </div>

        </div>

        <label className="block text-sm font-medium">
          Clinician Review Notes *

          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            rows={3}
            maxLength={2000}
            placeholder="Document the reasoning for your decision..."
            disabled={
              demoRole !== 'clinician' || !current
            }
            className="mt-2 w-full rounded-lg
              border border-slate-300 p-3
              text-sm font-normal outline-none
              focus:border-primary"
          />

        </label>

        {error && (
          <div role="alert" className="rounded-lg
            bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <div className="flex flex-wrap
          justify-end gap-3">

          <button
            onClick={() => handleDecision('Rejected')}
            disabled={!canReview}
            className="flex items-center gap-2
              rounded-lg border border-red-200
              px-4 py-2.5 text-sm text-red-700
              hover:bg-red-50 disabled:opacity-40"
          >
            <XCircle size={16} />
            Reject
          </button>

          <button
            onClick={() => handleDecision('Modified')}
            disabled={
              !canReview ||
              unchanged ||
              !selected.length
            }
            className="flex items-center gap-2
              rounded-lg border border-amber-200
              px-4 py-2.5 text-sm text-amber-700
              hover:bg-amber-50 disabled:opacity-40"
          >
            <Pencil size={16} />
            Modify & Approve
          </button>

          <button
            onClick={() => handleDecision('Approved')}
            disabled={!canReview || !unchanged}
            className="flex items-center gap-2
              rounded-lg bg-teal-600 px-4 py-2.5
              text-sm text-white
              hover:bg-teal-700 disabled:opacity-40"
          >
            <CheckCircle size={16} />
            Approve Plan
          </button>

        </div>

      </div>

    </article>
  )
}
