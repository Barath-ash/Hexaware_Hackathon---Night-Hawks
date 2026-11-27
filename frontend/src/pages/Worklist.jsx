
import { useState } from 'react'

import {
  AlertTriangle,
  Activity,
  ShieldCheck,
  Clock,
  Search,
  ArrowDownWideNarrow,
  FilterX
} from 'lucide-react'

import usePatients from '../hooks/usePatients'
import { departments } from '../data/patients'

import StatCard from '../components/common/StatCard'
import LoadingState from '../components/common/LoadingState'
import ErrorState from '../components/common/ErrorState'
import WorklistTable from '../components/worklist/WorklistTable'

import {
  sortByRisk,
  getRiskSummary,
  hasAssessment
} from '../utils/risk'

export default function Worklist() {
  const {
    patients,
    loading,
    error,
    refreshPatients
  } = usePatients()

  const [search, setSearch] = useState('')
  const [department, setDepartment] = useState('All')
  const [risk, setRisk] = useState('All')
  const [review, setReview] = useState('All')

  const summary = getRiskSummary(patients)

  const query = search.trim().toLowerCase()

  const rankedPatients = sortByRisk(patients)
    .map((patient, index) => ({
      ...patient,
      priority: hasAssessment(patient)
        ? index + 1
        : null
    }))

  const filteredPatients = rankedPatients
    .filter(patient => {
      const matchesSearch =
        patient.name.toLowerCase().includes(query) ||
        patient.patient_code.toLowerCase().includes(query)

      const matchesDepartment =
        department === 'All' ||
        patient.department === department

      const matchesRisk =
        risk === 'All' ||
        patient.risk_level === risk

      const matchesReview =
        review === 'All' ||
        patient.review_status === review

      return (
        matchesSearch &&
        matchesDepartment &&
        matchesRisk &&
        matchesReview
      )
    })

  function clearFilters() {
    setSearch('')
    setDepartment('All')
    setRisk('All')
    setReview('All')
  }

  const selectStyle = `rounded-lg border
    border-slate-300 bg-white px-4 py-2.5 text-sm`

  if (loading) {
    return (
      <LoadingState message="Loading patient risk worklist..." />
    )
  }

  if (error) {
    return (
      <ErrorState
        message={error}
        onRetry={() =>
          refreshPatients().catch(() => {})
        }
      />
    )
  }

  return (
    <div className="space-y-6">

      <div>
        <h1 className="text-2xl font-bold lg:text-3xl">
          Prioritized Risk Worklist
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Identify patients requiring attention
          and coordinate post-discharge care.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2
        xl:grid-cols-4">

        <StatCard
          title="High-Risk Patients"
          value={summary.high}
          icon={AlertTriangle}
          variant="red"
          description="Requires clinician review"
        />

        <StatCard
          title="Medium-Risk Patients"
          value={summary.medium}
          icon={Activity}
          variant="amber"
          description="Moderate model-estimated risk"
        />

        <StatCard
          title="Low-Risk Patients"
          value={summary.low}
          icon={ShieldCheck}
          variant="green"
          description="Lower model-estimated risk"
        />

        <StatCard
          title="Not Assessed"
          value={summary.notAssessed}
          icon={Clock}
          variant="blue"
          description="Awaiting risk assessment"
        />

      </div>

      {summary.assessed === 0 && (
        <div className="flex items-start gap-3
          rounded-lg border border-amber-200
          bg-amber-50 p-4 text-sm text-amber-800">

          <Clock size={20} className="shrink-0" />

          <div>
            <p className="font-medium">
              Risk Assessments Pending
            </p>

            <p className="mt-1">
              No patients have been assessed by the
              Machine Learning model. Patients will
              be prioritized automatically once
              actual predictions become available.
            </p>
          </div>

        </div>
      )}

      <section className="overflow-hidden rounded-xl
        border border-slate-200 bg-white shadow-sm">

        <div className="flex flex-wrap items-center
          justify-between gap-3 p-5">

          <div>
            <h2 className="font-semibold">
              Patient Priority Queue
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              {summary.assessed} assessed out of{' '}
              {summary.total} registered patients
            </p>
          </div>

          <div className="flex items-center gap-2
            rounded-lg bg-teal-50 px-3 py-2
            text-xs font-medium text-primary">

            <ArrowDownWideNarrow size={16} />
            Highest Risk First

          </div>

        </div>

        <div className="flex flex-wrap gap-3
          border-t border-slate-100 p-5">

          <div className="relative min-w-48 flex-1">

            <Search
              size={18}
              className="absolute left-3 top-3
                text-slate-400"
            />

            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search patient..."
              aria-label="Search worklist"
              className="w-full rounded-lg border
                border-slate-300 py-2.5 pl-10 pr-4
                text-sm outline-none focus:border-primary"
            />

          </div>

          <select
            value={department}
            onChange={e =>
              setDepartment(e.target.value)
            }
            aria-label="Filter by department"
            className={selectStyle}
          >
            <option value="All">
              All Departments
            </option>

            {departments.map(item => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}

          </select>

          <select
            value={risk}
            onChange={e => setRisk(e.target.value)}
            aria-label="Filter by risk"
            className={selectStyle}
          >
            <option value="All">
              All Risk Levels
            </option>

            {['High', 'Medium', 'Low', 'Not Assessed']
              .map(level => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}

          </select>

          <select
            value={review}
            onChange={e => setReview(e.target.value)}
            aria-label="Filter by review status"
            className={selectStyle}
          >
            <option value="All">
              All Review Statuses
            </option>

            {[
              'Not Started',
              'Pending',
              'Reviewed'
            ].map(status => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}

          </select>

          <button
            onClick={clearFilters}
            className="flex items-center gap-2
              rounded-lg border border-slate-300
              px-4 py-2.5 text-sm text-slate-600
              hover:bg-slate-50"
          >
            <FilterX size={16} />
            Reset
          </button>

        </div>

        <WorklistTable
          patients={filteredPatients}
        />

        <div className="border-t border-slate-200
          px-5 py-4 text-sm text-slate-500">

          Showing {filteredPatients.length} of{' '}
          {patients.length} patients

        </div>

      </section>

      <div className="rounded-lg border
        border-slate-200 bg-white p-4
        text-xs leading-relaxed text-slate-500">

        Priority is determined by model-estimated
        readmission probability. Unassessed patients
        appear after assessed patients and do not
        receive a numerical priority rank.
        Clinical urgency must be evaluated separately.

      </div>

    </div>
  )
}
