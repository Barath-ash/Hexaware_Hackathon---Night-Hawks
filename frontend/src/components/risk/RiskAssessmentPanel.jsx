
import { useState } from 'react'

import {
  BrainCircuit,
  RefreshCw,
  ShieldCheck,
  AlertTriangle,
  LoaderCircle,
  TrendingUp,
  TrendingDown,
  Activity,
  CheckCircle2
} from 'lucide-react'

import usePatients from '../../hooks/usePatients'
import useAuth from '../../hooks/useAuth'



import {
  requestRiskAssessment,
  reviewRiskAssessment
} from '../../services/risk.service'

const riskColors = {
  High: '#DC2626',
  Medium: '#D97706',
  Low: '#16A34A',
  'Not Assessed': '#94A3B8'
}
function RiskBadge({ level }) {
  const styles = {
    High: 'bg-red-100 text-red-700',
    Medium: 'bg-amber-100 text-amber-700',
    Low: 'bg-green-100 text-green-700',
    'Not Assessed': 'bg-slate-100 text-slate-600'
  }

  return (
    <span
      className={`rounded-full px-3 py-1 text-sm font-semibold ${
        styles[level] || styles['Not Assessed']
      }`}
    >
      {level}
    </span>
  )
}

export default function RiskAssessmentPanel({ patient }) {

  const { refreshPatients } = usePatients()
  const { role } = useAuth()

  const [generating, setGenerating] = useState(false)
  const [reviewing, setReviewing] = useState(false)

  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const hasAssessment =
    Boolean(patient.assessment_id) &&
    typeof patient.risk_score === 'number' &&
    Number.isFinite(patient.risk_score)

  const riskScore = hasAssessment
    ? patient.risk_score
    : 0

  const riskPercentage = riskScore * 100

  const riskLevel =
    patient.risk_level || 'Not Assessed'

  const color =
    riskColors[riskLevel] || riskColors['Not Assessed']

  const drivers = Array.isArray(patient.risk_drivers)
    ? [...patient.risk_drivers]
        .sort(
          (a, b) =>
            Math.abs(b.contribution) -
            Math.abs(a.contribution)
        )
        .slice(0, 6)
    : []

  const maxContribution = Math.max(
    ...drivers.map(
      driver => Math.abs(driver.contribution)
    ),
    0.001
  )

  const isReviewed =
    patient.review_status === 'Reviewed'

  const canGenerate =
    ['coordinator', 'clinician'].includes(role)

  const canReview =
    role === 'clinician' &&
    hasAssessment &&
    !isReviewed

  async function generateAssessment() {

    setGenerating(true)
    setError('')
    setMessage('')

    try {

      await requestRiskAssessment(
        patient.encounter_id
      )

      await refreshPatients({
        background: true
      })

      setMessage(
        'Risk assessment generated successfully.'
      )

    } catch (error) {

      setError(error.message)

    } finally {

      setGenerating(false)
    }
  }

  async function submitReview() {

    if (!notes.trim()) {
      setError('Please enter clinical review notes.')
      return
    }

    setReviewing(true)
    setError('')
    setMessage('')

    try {

      await reviewRiskAssessment(
        patient.assessment_id,
        notes.trim()
      )

      await refreshPatients({
        background: true
      })

      setNotes('')

      setMessage(
        'Clinical review completed successfully.'
      )

    } catch (error) {

      setError(error.message)

    } finally {

      setReviewing(false)
    }
  }

  return (

    <div className="space-y-6">

      {/* Header */}

      <div className="flex flex-wrap items-center justify-between gap-4">

        <div>
          <h2 className="text-xl font-semibold text-slate-900">
            AI Readmission Risk Assessment
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Machine learning-based prediction of
            hospital readmission within 30 days.
          </p>
        </div>

        {canGenerate && (

          <button
            onClick={generateAssessment}
            disabled={
              generating ||
              reviewing ||
              !patient.encounter_id
            }
            className="flex items-center gap-2 rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-teal-700 disabled:opacity-50"
          >

            {generating ? (

              <LoaderCircle
                size={18}
                className="animate-spin"
              />

            ) : hasAssessment ? (

              <RefreshCw size={18} />

            ) : (

              <BrainCircuit size={18} />

            )}

            {generating
              ? 'Generating Assessment...'
              : hasAssessment
                ? 'Regenerate Assessment'
                : 'Generate Risk Assessment'}

          </button>
        )}

      </div>

      {/* Error and success messages */}

      {error && (

        <div className="flex items-center gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">

          <AlertTriangle size={18} />

          {error}

        </div>
      )}

      {message && (

        <div className="flex items-center gap-3 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">

          <CheckCircle2 size={18} />

          {message}

        </div>
      )}

      {/* Empty state */}

      {!hasAssessment ? (

        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">

          <BrainCircuit
            size={48}
            className="mx-auto mb-4 text-teal-600"
          />

          <h3 className="text-lg font-semibold text-slate-900">
            No Risk Assessment Available
          </h3>

          <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
            Generate a risk assessment using the
            patient's clinical information and
            trained machine learning model.
          </p>

        </div>

      ) : (

        <>

          <div className="grid gap-6 lg:grid-cols-2">

            {/* Risk score */}

            <div className="rounded-xl border border-slate-200 bg-white p-6">

              <h3 className="font-semibold text-slate-900">
                Readmission Risk Score
              </h3>

              <div className="relative mx-auto my-6 h-48 w-48">

                <svg
                  viewBox="0 0 120 120"
                  className="h-full w-full -rotate-90"
                >

                  <circle
                    cx="60"
                    cy="60"
                    r="50"
                    fill="none"
                    stroke="#E2E8F0"
                    strokeWidth="10"
                  />

                  <circle
                    cx="60"
                    cy="60"
                    r="50"
                    fill="none"
                    stroke={color}
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray={2 * Math.PI * 50}
                    strokeDashoffset={
                      2 * Math.PI * 50 *
                      (1 - riskScore)
                    }
                  />

                </svg>

                <div className="absolute inset-0 flex flex-col items-center justify-center">

                  <span
                    className="text-4xl font-bold"
                    style={{ color }}
                  >
                    {riskPercentage.toFixed(1)}%
                  </span>

                  <span className="mt-1 text-xs text-slate-500">
                    Predicted Risk
                  </span>

                </div>

              </div>

              <div className="flex justify-center">
                <RiskBadge level={riskLevel} />
              </div>

              <p className="mt-4 text-center text-xs text-slate-500">
                Estimated probability of readmission
                within 30 days.
              </p>

            </div>

            {/* Assessment information */}

            <div className="rounded-xl border border-slate-200 bg-white p-6">

              <h3 className="mb-5 font-semibold text-slate-900">
                Assessment Information
              </h3>

              <div className="space-y-4">

                {[
                  [
                    'Prediction Model',
                    'Logistic Regression'
                  ],
                  [
                    'Model Version',
                    patient.model_version || 'Unavailable'
                  ],
                  [
                    'Prediction Window',
                    '30 Days'
                  ],
                  [
                    'Assessment Date',
                    patient.assessed_at
                      ? new Date(
                          patient.assessed_at
                        ).toLocaleString('en-IN')
                      : 'Unavailable'
                  ],
                  [
                    'Clinical Review',
                    patient.review_status
                  ]
                ].map(([label, value]) => (

                  <div
                    key={label}
                    className="flex justify-between gap-4 border-b border-slate-100 pb-3 text-sm"
                  >

                    <span className="text-slate-500">
                      {label}
                    </span>

                    <span className="break-all text-right font-medium text-slate-800">
                      {value}
                    </span>

                  </div>

                ))}

              </div>

            </div>

          </div>

          {/* High risk warning */}

          {riskLevel === 'High' && !isReviewed && (

            <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4">

              <AlertTriangle
                size={22}
                className="shrink-0 text-red-600"
              />

              <div>

                <h4 className="font-semibold text-red-800">
                  High-Risk Patient — Clinical Review Required
                </h4>

                <p className="mt-1 text-sm text-red-700">
                  A clinician must review this risk
                  assessment before approving the
                  associated intervention plan.
                </p>

              </div>

            </div>

          )}

          {/* Explainable AI */}

          <div className="rounded-xl border border-slate-200 bg-white p-6">

            <div className="mb-6 flex items-center gap-3">

              <Activity
                size={22}
                className="text-teal-600"
              />

              <div>

                <h3 className="font-semibold text-slate-900">
                  Explainable Risk Drivers
                </h3>

                <p className="text-sm text-slate-500">
                  Clinical features with the largest
                  contributions to the prediction.
                </p>

              </div>

            </div>

            <div className="space-y-5">

              {drivers.map((driver, index) => {

                const increases =
                  driver.contribution > 0

                const decreases =
                  driver.contribution < 0

                const barColor = increases
                  ? 'bg-red-500'
                  : decreases
                    ? 'bg-green-500'
                    : 'bg-slate-400'

                return (

                  <div
                    key={driver.feature || index}
                    className="space-y-2"
                  >

                    <div className="flex flex-wrap items-center justify-between gap-2">

                      <div>

                        <p className="text-sm font-medium text-slate-800">
                          {driver.label}
                        </p>

                        <p className="text-xs text-slate-500">
                          Recorded value: {String(driver.value)}
                        </p>

                      </div>

                      <div className="flex items-center gap-1 text-sm">

                        {increases ? (

                          <TrendingUp
                            size={16}
                            className="text-red-600"
                          />

                        ) : decreases ? (

                          <TrendingDown
                            size={16}
                            className="text-green-600"
                          />

                        ) : (

                          <Activity size={16} />

                        )}

                        <span className={
                          increases
                            ? 'text-red-600'
                            : decreases
                              ? 'text-green-600'
                              : 'text-slate-500'
                        }>

                          {increases
                            ? 'Increases risk'
                            : decreases
                              ? 'Decreases risk'
                              : 'Neutral'}

                        </span>

                      </div>

                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-slate-100">

                      <div
                        className={`h-full rounded-full ${barColor}`}
                        style={{
                          width: `${
                            Math.abs(driver.contribution) /
                            maxContribution * 100
                          }%`
                        }}
                      />

                    </div>

                    <p className="text-xs text-slate-500">

                      Model contribution: {
                        driver.contribution > 0
                          ? '+'
                          : ''
                      }{
                        driver.contribution.toFixed(3)
                      }

                    </p>

                  </div>

                )

              })}

              {drivers.length === 0 && (

                <p className="text-sm text-slate-500">
                  No risk drivers available.
                </p>

              )}

            </div>

            <p className="mt-6 border-t border-slate-100 pt-4 text-xs text-slate-500">
              Contributions represent associations learned
              by the model on the log-odds scale.
              They do not establish medical causation.
            </p>

          </div>

          {/* Human-in-the-loop clinical review */}

          <div className="rounded-xl border border-slate-200 bg-white p-6">

            <div className="mb-4 flex items-center gap-2">

              <ShieldCheck
                size={22}
                className="text-teal-600"
              />

              <h3 className="font-semibold text-slate-900">
                Clinician Review
              </h3>

            </div>

            {isReviewed ? (

              <div className="rounded-lg border border-green-200 bg-green-50 p-4">

                <p className="flex items-center gap-2 font-medium text-green-800">

                  <CheckCircle2 size={18} />

                  Reviewed by Clinician

                </p>

                <p className="mt-3 whitespace-pre-wrap text-sm text-slate-700">
                  {patient.review_notes}
                </p>

                {patient.reviewed_at && (

                  <p className="mt-3 text-xs text-slate-500">
                    Reviewed on {
                      new Date(
                        patient.reviewed_at
                      ).toLocaleString('en-IN')
                    }
                  </p>

                )}

              </div>

            ) : canReview ? (

              <div className="space-y-4">

                <p className="text-sm text-slate-500">
                  Review the prediction and supporting
                  clinical information before confirming
                  this assessment.
                </p>

                <textarea
                  value={notes}
                  onChange={
                    event => setNotes(event.target.value)
                  }
                  rows={4}
                  placeholder="Enter clinical observations and review notes..."
                  className="w-full rounded-lg border border-slate-300 p-3 text-sm outline-none focus:border-teal-500"
                />

                <button
                  onClick={submitReview}
                  disabled={
                    reviewing ||
                    generating ||
                    !notes.trim()
                  }
                  className="flex items-center gap-2 rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-teal-700 disabled:opacity-50"
                >

                  {reviewing ? (

                    <LoaderCircle
                      size={18}
                      className="animate-spin"
                    />

                  ) : (

                    <ShieldCheck size={18} />

                  )}

                  {reviewing
                    ? 'Submitting Review...'
                    : 'Confirm Clinical Review'}

                </button>

              </div>

            ) : (

              <div className="rounded-lg bg-amber-50 p-4 text-sm text-amber-800">
                Awaiting clinician review.
                Only authorized clinicians can
                confirm this assessment.
              </div>

            )}

          </div>

        </>

      )}

      {/* Clinical safety disclaimer */}

      <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-500">

        <strong>Clinical Decision Support:</strong>

        {' '}This prediction is generated by a research
        prototype trained on historical hospital data.
        It is not clinically validated and must not
        replace professional medical judgment.

      </div>

    </div>

  )
}
