
import { HeartPulse } from 'lucide-react'

import {
  dischargeLanguages
} from '../../data/discharge'

import {
  formatTaskDate
} from '../../utils/followups'

export default function DischargeDocument({
  document
}) {
  const labels =
    dischargeLanguages[document.language]

  const patient = document.patient_snapshot

  return (
    <article
      id="discharge-print-area"
      lang={document.language === 'Tamil' ? 'ta' : 'en'}
      className="rounded-xl border border-slate-200
        bg-white p-6 text-slate-900 sm:p-8"
    >

      <header className="border-b-2
        border-teal-600 pb-5">

        <div className="flex items-center gap-3">

          <HeartPulse
            size={38}
            className="text-teal-600"
          />

          <div>
            <h2 className="text-2xl font-bold
              text-slate-900">
              CareBridge AI
            </h2>

            <p className="text-xs text-slate-500">
              Hospital Care Coordination
            </p>
          </div>

        </div>

        <h1 className="mt-6 text-xl font-semibold">
          {labels.documentTitle}
        </h1>

        <p className="mt-2 text-xs text-slate-500">
          {labels.disclaimer}
        </p>

      </header>

      <div className="mt-6 grid gap-4
        rounded-lg bg-slate-50 p-4
        sm:grid-cols-2">

        {[
          [labels.patientName, patient.name],
          [labels.patientCode, patient.patient_code],
          [labels.department, patient.department],
          [
            labels.dischargeDate,
            patient.discharge_date || '—'
          ]
        ].map(([label, value]) => (
          <div key={label}>
            <p className="text-xs text-slate-500">
              {label}
            </p>

            <p className="mt-1 text-sm font-semibold">
              {value}
            </p>
          </div>
        ))}

      </div>

      <div className="mt-6 space-y-6">

        {Object.entries(labels.sections).map(
          ([key, title], index) => (
            <section
              key={key}
              className="discharge-section"
            >

              <h3 className="border-b
                border-slate-200 pb-2
                font-semibold text-teal-800">

                {index + 1}. {title}

              </h3>

              <p className="mt-3 whitespace-pre-wrap
                text-sm leading-7 text-slate-700">

                {document.instructions[key]}

              </p>

            </section>
          )
        )}

        <section className="discharge-section">

          <h3 className="border-b
            border-slate-200 pb-2
            font-semibold text-teal-800">

            {labels.followUpActivities}

          </h3>

          {!document.follow_ups.length ? (
            <p className="mt-3 text-sm text-slate-500">
              {labels.noActivities}
            </p>
          ) : (
            <div className="mt-3 space-y-3">

              {document.follow_ups.map(task => (
                <div
                  key={task.id}
                  className="rounded-lg border
                    border-slate-200 p-3"
                >

                  <p className="text-sm font-medium">
                    {labels.interventions[
                      task.intervention_id
                    ] || task.intervention_id}
                  </p>

                  <p className="mt-1 text-xs
                    text-slate-500">

                    {task.scheduled_at
                      ? formatTaskDate(task.scheduled_at)
                      : labels.notScheduled}

                  </p>

                  <p className="mt-1 text-xs
                    text-teal-700">

                    {labels.statuses[task.status] ||
                      task.status}

                  </p>

                </div>
              ))}

            </div>
          )}

        </section>

      </div>

      {document.status === 'Approved' && (
        <footer className="mt-8 border-t
          border-slate-200 pt-5">

          <p className="text-sm font-semibold">
            {labels.approvedBy}: {document.reviewed_by}
          </p>

          <p className="mt-2 text-xs text-slate-500">
            {labels.approvedAt}:{' '}
            {formatTaskDate(document.reviewed_at)}
          </p>

        </footer>
      )}

      <p className="mt-6 text-center
        text-xs text-slate-400">

        CareBridge AI — Proof of Concept

      </p>

    </article>
  )
}
