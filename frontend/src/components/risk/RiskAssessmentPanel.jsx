
import {
  BrainCircuit,
  ShieldCheck,
  AlertTriangle,
  Clock
} from 'lucide-react'

import RiskGauge from './RiskGauge'
import RiskDrivers from './RiskDrivers'
import RiskBadge from '../common/RiskBadge'

import {
  hasAssessment,
  formatRiskScore
} from '../../utils/risk'

function DetailRow({ label, value }) {
  return (
    <div className="flex items-center
      justify-between gap-3 border-b
      border-slate-100 py-3 text-sm">

      <span className="text-slate-500">
        {label}
      </span>

      <span className="font-medium">
        {value}
      </span>

    </div>
  )
}

export default function RiskAssessmentPanel({
  patient
}) {
  const assessed = hasAssessment(patient)

  const clinicalFields = [
    ['Age Group', patient.age_group],
    ['Length of Stay', `${patient.time_in_hospital} days`],
    ['Previous Admissions', patient.number_inpatient],
    ['Emergency Visits', patient.number_emergency],
    ['Outpatient Visits', patient.number_outpatient],
    ['Medication Count', patient.num_medications],
    ['Number of Diagnoses', patient.number_diagnoses],
    ['Primary Diagnosis', patient.diag_1 || 'Not recorded']
  ]

  return (
    <div className="space-y-6">

      <div className="flex flex-wrap items-center
        justify-between gap-4 rounded-xl border
        border-slate-200 bg-white p-6">

        <div className="flex items-center gap-4">

          <div className="rounded-xl bg-teal-50 p-4">
            <BrainCircuit
              size={30}
              className="text-primary"
            />
          </div>

          <div>
            <h2 className="text-xl font-semibold">
              AI Readmission Risk Assessment
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Predict readmission risk before discharge.
            </p>
          </div>

        </div>

        <button
          disabled
          title="Available after ML and backend integration"
          className="flex items-center gap-2 rounded-lg
            bg-primary px-5 py-3 text-sm font-medium
            text-white disabled:opacity-50"
        >
          <BrainCircuit size={18} />

          {assessed
            ? 'Reassess Risk'
            : 'Generate Risk Assessment'}
        </button>

      </div>

      {!assessed && (
        <div className="flex items-start gap-3
          rounded-lg border border-amber-200
          bg-amber-50 p-4 text-sm text-amber-800">

          <Clock size={20} className="shrink-0" />

          <div>
            <p className="font-medium">
              Machine Learning Integration Pending
            </p>

            <p className="mt-1">
              Clinical information is available for
              inspection. Risk assessment will be
              enabled after the trained model and
              authenticated API are connected.
            </p>
          </div>

        </div>
      )}

      <div className="grid gap-5 xl:grid-cols-2">

        <RiskGauge
          score={patient.risk_score}
          level={patient.risk_level}
        />

        <section className="rounded-xl border
          border-slate-200 bg-white p-6">

          <h2 className="font-semibold">
            Assessment Summary
          </h2>

          <div className="mt-4">

            <DetailRow
              label="Risk Classification"
              value={
                <RiskBadge
                  level={patient.risk_level}
                />
              }
            />

            <DetailRow
              label="Risk Score"
              value={formatRiskScore(
                patient.risk_score
              )}
            />

            <DetailRow
              label="Prediction Window"
              value="30 Days"
            />

            <DetailRow
              label="Model Version"
              value={
                assessed
                  ? patient.model_version || 'Unknown'
                  : 'Not Available'
              }
            />

            <DetailRow
              label="Assessment Date"
              value={
                assessed && patient.assessed_at
                  ? new Date(
                      patient.assessed_at
                    ).toLocaleString()
                  : 'Not Assessed'
              }
            />

            <DetailRow
              label="Clinical Review"
              value={patient.review_status}
            />

          </div>

        </section>

      </div>

      {assessed && patient.risk_level === 'High' && (
        <div className="flex items-start gap-3
          rounded-lg border border-red-200
          bg-red-50 p-4 text-red-700">

          <AlertTriangle
            size={22}
            className="shrink-0"
          />

          <div>
            <p className="font-semibold">
              High-Risk Patient
            </p>

            <p className="mt-1 text-sm">
              A clinician must review this high-risk
              assessment and any proposed intervention
              plan before clinical actions are activated.
            </p>
          </div>

        </div>
      )}

      <RiskDrivers
        drivers={
          assessed
            ? patient.risk_drivers || []
            : []
        }
      />

      <section className="rounded-xl border
        border-slate-200 bg-white p-6">

        <h2 className="font-semibold">
          Clinical Information for Assessment
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Patient information available for the
          planned prediction model.
        </p>

        <div className="mt-4 grid gap-4
          sm:grid-cols-2 xl:grid-cols-4">

          {clinicalFields.map(([label, value]) => (
            <div
              key={label}
              className="rounded-lg border
                border-slate-200 bg-slate-50 p-4"
            >
              <p className="text-xs text-slate-500">
                {label}
              </p>

              <p className="mt-2 text-lg font-semibold">
                {value ?? 'Not recorded'}
              </p>
            </div>
          ))}

        </div>

      </section>

      <div className="flex items-start gap-3
        rounded-lg border border-teal-200
        bg-teal-50 p-4 text-sm text-teal-800">

        <ShieldCheck
          size={22}
          className="shrink-0"
        />

        <p>
          CareBridge AI is a clinical decision-support
          proof of concept. Predictions do not replace
          professional clinical judgment or determine
          treatment independently.
        </p>

      </div>

    </div>
  )
}
