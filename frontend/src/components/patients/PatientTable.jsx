
import { Link } from 'react-router-dom'
import {
  Eye,
  Pencil,
  UserRound,
  Users
} from 'lucide-react'

import RiskBadge from '../common/RiskBadge'

export default function PatientTable({
  patients,
  onEdit
}) {
  if (patients.length === 0) {
    return (
      <div className="flex min-h-64 flex-col
        items-center justify-center text-center">

        <Users size={42} className="text-slate-300" />

        <h3 className="mt-4 font-medium">
          No patients found
        </h3>

        <p className="mt-1 text-sm text-slate-500">
          Try changing the search or filters.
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
              'Patient',
              'Age Group',
              'Gender',
              'Department',
              'Admission Date',
              'Risk Status',
              'Actions'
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
          {patients.map(patient => (
            <tr
              key={patient.id}
              className="transition-colors hover:bg-slate-50"
            >
              <td className="px-5 py-4">
                <div className="flex items-center gap-3">

                  <div className="rounded-full
                    bg-teal-50 p-3 text-primary">
                    <UserRound size={20} />
                  </div>

                  <div>
                    <Link
                      to={`/patients/${patient.id}`}
                      className="font-semibold
                        hover:text-primary"
                    >
                      {patient.name}
                    </Link>

                    <p className="mt-1 text-xs text-slate-500">
                      {patient.patient_code}
                    </p>
                  </div>

                </div>
              </td>

              <td className="px-5 py-4">
                {patient.age_group}
              </td>

              <td className="px-5 py-4">
                {patient.gender}
              </td>

              <td className="px-5 py-4">
                {patient.department}
              </td>

              <td className="px-5 py-4">
                {patient.admission_date}
              </td>

              <td className="px-5 py-4">
                <RiskBadge level={patient.risk_level} />
              </td>

              <td className="px-5 py-4">
                <div className="flex items-center gap-2">

                  <Link
                    to={`/patients/${patient.id}`}
                    title="View patient"
                    aria-label={`View ${patient.name}`}
                    className="rounded-lg p-2
                      text-primary hover:bg-teal-50"
                  >
                    <Eye size={18} />
                  </Link>

                  <button
                    onClick={() => onEdit(patient)}
                    title="Edit patient"
                    aria-label={`Edit ${patient.name}`}
                    className="rounded-lg p-2
                      text-slate-500 hover:bg-slate-100"
                  >
                    <Pencil size={18} />
                  </button>

                </div>
              </td>
            </tr>
          ))}
        </tbody>

      </table>
    </div>
  )
}
