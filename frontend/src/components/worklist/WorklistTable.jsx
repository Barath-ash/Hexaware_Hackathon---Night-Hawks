
import { Link } from 'react-router-dom'

import {
  ArrowRight,
  ListFilter,
  UserRound
} from 'lucide-react'


import RiskBadge from '../common/RiskBadge'

import {
  hasAssessment,
  formatRiskScore,
  riskColors
} from '../../utils/risk'

function ReviewStatus({ status }) {
  const styles = {
    Pending: 'bg-amber-50 text-amber-700',
    Approved: 'bg-green-50 text-green-700',
    Rejected: 'bg-red-50 text-red-700',
    Modified: 'bg-blue-50 text-blue-700',
    'Not Started': 'bg-slate-100 text-slate-600'
  }

  return (
    <span className={`inline-flex whitespace-nowrap
      rounded-full px-3 py-1 text-xs font-medium
      ${styles[status] || styles['Not Started']}`}>

      {status || 'Not Started'}

    </span>
  )
}

export default function WorklistTable({
  patients
}) {
  if (!patients.length) {
    return (
      <div className="flex min-h-64 flex-col
        items-center justify-center text-center">

        <ListFilter
          size={42}
          className="text-slate-300"
        />

        <h3 className="mt-4 font-medium">
          No Matching Patients
        </h3>

        <p className="mt-1 text-sm text-slate-500">
          Try changing the worklist filters.
        </p>

      </div>
    )
  }

  return (
    <div className="overflow-x-auto">

      <table className="w-full whitespace-nowrap
        text-left text-sm">

        <thead className="border-y border-slate-200
          bg-slate-50 text-xs text-slate-500">

          <tr>
            {[
              'Priority',
              'Patient',
              'Department',
              'Risk Score',
              'Risk Level',
              'Review Status',
              'Action'
            ].map(column => (
              <th
                key={column}
                className="px-5 py-4 font-semibold"
              >
                {column}
              </th>
            ))}
          </tr>

        </thead>

        <tbody className="divide-y divide-slate-100">

          {patients.map(patient => {
            const assessed = hasAssessment(patient)

            const color =
              riskColors[patient.risk_level] ||
              riskColors['Not Assessed']

            return (
              <tr
                key={patient.id}
                className="hover:bg-slate-50"
              >

                <td className="px-5 py-4">

                  {assessed ? (
                    <span className="font-semibold">
                      #{patient.priority}
                    </span>
                  ) : (
                    <span className="text-slate-400">
                      —
                    </span>
                  )}

                </td>

                <td className="px-5 py-4">

                  <div className="flex items-center gap-3">

                    <div className="rounded-full
                      bg-teal-50 p-3 text-primary">

                      <UserRound size={19} />

                    </div>

                    <div>
                      <p className="font-semibold">
                        {patient.name}
                      </p>

                      <p className="mt-1 text-xs
                        text-slate-500">

                        {patient.patient_code}

                      </p>
                    </div>

                  </div>

                </td>

                <td className="px-5 py-4">
                  {patient.department}
                </td>

                <td className="px-5 py-4">

                  {assessed ? (
                    <div className="min-w-24">

                      <p
                        className="font-semibold"
                        style={{ color }}
                      >
                        {formatRiskScore(
                          patient.risk_score
                        )}
                      </p>

                      <div className="mt-2 h-2
                        overflow-hidden rounded-full
                        bg-slate-100">

                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${patient.risk_score * 100}%`,
                            backgroundColor: color
                          }}
                        />

                      </div>

                    </div>
                  ) : (
                    <span className="text-xs text-slate-500">
                      Not Assessed
                    </span>
                  )}

                </td>

                <td className="px-5 py-4">
                  <RiskBadge
                    level={patient.risk_level}
                  />
                </td>

                <td className="px-5 py-4">
                  <ReviewStatus
                    status={patient.review_status}
                  />
                </td>

                <td className="px-5 py-4">

                  <Link
                    to={`/patients/${patient.id}?tab=risk`}
                    className="inline-flex items-center
                      gap-2 rounded-lg bg-teal-50
                      px-3 py-2 text-xs font-medium
                      text-primary hover:bg-teal-100"
                  >
                    {assessed
                      ? 'View Assessment'
                      : 'View Patient'}

                    <ArrowRight size={15} />
                  </Link>

                </td>

              </tr>
            )
          })}

        </tbody>

      </table>

    </div>
  )
}
