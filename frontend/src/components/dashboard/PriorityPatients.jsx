
import { Link } from 'react-router-dom'

import {
  ArrowRight,
  ShieldCheck,
  UserRound
} from 'lucide-react'

import RiskBadge from '../common/RiskBadge'

import {
  formatRiskScore
} from '../../utils/risk'

export default function PriorityPatients({
  patients
}) {
  return (
    <section className="overflow-hidden
      rounded-xl border border-slate-200
      bg-white shadow-sm">

      <div className="flex flex-wrap
        items-center justify-between
        gap-3 p-5">

        <div>
          <h2 className="font-semibold">
            Priority Patients
          </h2>

          <p className="mt-1 text-xs
            text-slate-500">
            Highest predicted readmission risk
          </p>
        </div>

        <Link
          to="/worklist"
          className="flex items-center gap-2
            text-sm font-medium text-primary"
        >
          View Worklist
          <ArrowRight size={16} />
        </Link>

      </div>

      {!patients.length ? (
        <div className="flex min-h-56
          flex-col items-center justify-center
          border-t border-slate-100 p-6
          text-center">

          <ShieldCheck
            size={44}
            className="text-slate-300"
          />

          <h3 className="mt-3 text-sm
            font-semibold">
            No High-Risk Assessments Available
          </h3>

          <p className="mt-2 max-w-sm
            text-xs leading-relaxed
            text-slate-500">

            Patients with high predicted risk
            will appear here after the machine
            learning model generates assessments.

          </p>

        </div>
      ) : (
        <div className="overflow-x-auto">

          <table className="w-full
            whitespace-nowrap text-left text-sm">

            <thead className="border-y
              border-slate-200 bg-slate-50
              text-xs text-slate-500">

              <tr>
                {[
                  'Priority',
                  'Patient',
                  'Department',
                  'Risk Score',
                  'Risk Level',
                  'Action'
                ].map(label => (
                  <th
                    key={label}
                    className="px-5 py-3 font-medium"
                  >
                    {label}
                  </th>
                ))}
              </tr>

            </thead>

            <tbody className="divide-y
              divide-slate-100">

              {patients.map((patient, index) => (
                <tr
                  key={patient.id}
                  className="hover:bg-slate-50"
                >

                  <td className="px-5 py-4">

                    <span className="rounded-lg
                      bg-red-50 px-3 py-2
                      font-semibold text-red-700">
                      #{index + 1}
                    </span>

                  </td>

                  <td className="px-5 py-4">

                    <div className="flex
                      items-center gap-3">

                      <div className="rounded-full
                        bg-slate-100 p-2">

                        <UserRound
                          size={18}
                          className="text-slate-500"
                        />

                      </div>

                      <div>
                        <p className="font-medium">
                          {patient.name}
                        </p>

                        <p className="mt-1 text-xs
                          text-slate-500">
                          {patient.patient_code}
                        </p>
                      </div>

                    </div>

                  </td>

                  <td className="px-5 py-4
                    text-slate-600">
                    {patient.department}
                  </td>

                  <td className="px-5 py-4
                    font-semibold text-red-600">

                    {formatRiskScore(
                      patient.risk_score
                    )}

                  </td>

                  <td className="px-5 py-4">

                    <RiskBadge
                      level={patient.risk_level}
                    />

                  </td>

                  <td className="px-5 py-4">

                    <Link
                      to={`/patients/${patient.id}?tab=risk`}
                      className="text-xs
                        font-medium text-primary"
                    >
                      View Assessment
                    </Link>

                  </td>

                </tr>
              ))}

            </tbody>

          </table>

        </div>
      )}

    </section>
  )
}
