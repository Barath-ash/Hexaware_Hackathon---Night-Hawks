
import { ChartNoAxesCombined } from 'lucide-react'

const featureLabels = {
  age: 'Age Group',
  age_group: 'Age Group',
  gender: 'Gender',
  admission_type_id: 'Admission Type',
  time_in_hospital: 'Length of Hospital Stay',
  number_inpatient: 'Previous Inpatient Visits',
  number_emergency: 'Previous Emergency Visits',
  number_outpatient: 'Previous Outpatient Visits',
  num_medications: 'Medication Count',
  num_lab_procedures: 'Laboratory Procedures',
  num_procedures: 'Medical Procedures',
  number_diagnoses: 'Number of Diagnoses',
  diag_1: 'Primary Diagnosis',
  diag_2: 'Secondary Diagnosis',
  diag_3: 'Additional Diagnosis',
  insulin: 'Insulin Status',
  change: 'Medication Changes',
  diabetesMed: 'Diabetes Medication'
}

export default function RiskDrivers({
  drivers = []
}) {
  const sortedDrivers = [...drivers]
    .filter(driver =>
      Number.isFinite(driver.contribution)
    )
    .sort(
      (a, b) =>
        Math.abs(b.contribution) -
        Math.abs(a.contribution)
    )
    .slice(0, 6)

  const maxContribution = Math.max(
    ...sortedDrivers.map(
      driver => Math.abs(driver.contribution)
    ),
    0.001
  )

  return (
    <section className="rounded-xl border
      border-slate-200 bg-white p-6">

      <h2 className="font-semibold">
        Explainable AI — Risk Drivers
      </h2>

      <p className="mt-1 text-sm text-slate-500">
        Features contributing most strongly to
        the model prediction
      </p>

      {sortedDrivers.length === 0 ? (
        <div className="flex min-h-56 flex-col
          items-center justify-center text-center">

          <ChartNoAxesCombined
            size={42}
            className="text-slate-300"
          />

          <h3 className="mt-4 text-sm font-medium">
            No Risk Drivers Available
          </h3>

          <p className="mt-2 max-w-sm
            text-xs text-slate-500">

            Feature contributions will appear after
            a successful ML risk assessment.

          </p>

        </div>
      ) : (
        <div className="mt-6 space-y-5">

          {sortedDrivers.map((driver, index) => {
            const positive =
              driver.contribution > 0

            const negative =
              driver.contribution < 0

            const width =
              Math.abs(driver.contribution) /
              maxContribution * 100

            return (
              <div
                key={`${driver.feature}-${index}`}
                className="space-y-2"
              >
                <div className="flex items-center
                  justify-between gap-3 text-sm">

                  <span className="font-medium">
                    {featureLabels[driver.feature] ||
                      driver.feature}
                  </span>

                  <span className={
                    positive
                      ? 'text-red-600'
                      : negative
                        ? 'text-green-600'
                        : 'text-slate-500'
                  }>
                    {positive ? '+' : ''}
                    {driver.contribution.toFixed(3)}
                  </span>

                </div>

                <div className="h-2.5 overflow-hidden
                  rounded-full bg-slate-100">

                  <div
                    style={{ width: `${width}%` }}
                    className={`h-full rounded-full
                      ${positive
                        ? 'bg-red-500'
                        : 'bg-green-500'}`}
                  />

                </div>

                <p className="text-xs text-slate-500">
                  {positive
                    ? 'Increases predicted risk'
                    : negative
                      ? 'Decreases predicted risk'
                      : 'Neutral contribution'}
                </p>

              </div>
            )
          })}

          <div className="rounded-lg bg-slate-50
            p-3 text-xs leading-relaxed text-slate-500">

            Contributions are expressed in model
            log-odds units, not percentage changes
            in probability. They describe model
            associations, not clinical causation.

          </div>

        </div>
      )}

    </section>
  )
}
