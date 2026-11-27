import usePatients from '../hooks/usePatients'

import {
  Users,
  Activity,
  ClipboardList,
  CalendarClock,
  ChartNoAxesCombined,
  ListChecks
} from 'lucide-react'

import StatCard from '../components/common/StatCard'

export default function Dashboard() {
    const { patients } = usePatients()

const highRiskPatients = patients.filter(
  patient => patient.risk_level === 'High'
).length

const pendingReviews = patients.filter(
  patient => patient.review_status === 'Pending'
).length
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold lg:text-3xl">
          Hospital Dashboard
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Monitor patient readmission risk, clinical reviews
          and post-discharge care activities.
        </p>
      </div>

      <div className="rounded-lg border border-teal-200
        bg-teal-50 p-4 text-sm text-teal-800">

        Frontend development preview. Live patient records
        and model predictions are not connected yet.
      </div>

      <div className="grid grid-cols-1 gap-5
        sm:grid-cols-2 xl:grid-cols-4">

       <StatCard
  title="Total Patients"
  value={patients.length}
  icon={Users}
  variant="teal"
  description="Registered demonstration patients"
/>

       <StatCard
  title="High-Risk Patients"
  value={highRiskPatients}
  icon={Activity}
  variant="red"
  description="Patients flagged by risk assessment"
/>

        <StatCard
  title="Pending Reviews"
  value={pendingReviews}
  icon={ClipboardList}
  variant="amber"
  description="Awaiting clinician review"
/>

        <StatCard
          title="Active Follow-ups"
          value="—"
          icon={CalendarClock}
          variant="blue"
          description="Approved care activities"
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <section className="rounded-xl border
          border-slate-200 bg-white p-6">

          <h2 className="font-semibold">
            Patient Risk Distribution
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Distribution of model-generated risk levels
          </p>

          <div className="flex min-h-64 flex-col
            items-center justify-center text-center">

            <Activity size={42} className="text-slate-300" />

            <p className="mt-4 text-sm font-medium">
              No risk assessments available
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Risk predictions will appear here.
            </p>
          </div>
        </section>

        <section className="rounded-xl border
          border-slate-200 bg-white p-6">

          <h2 className="font-semibold">
            Department-wise Readmissions
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Recorded 30-day readmission outcomes
          </p>

          <div className="flex min-h-64 flex-col
            items-center justify-center text-center">

            <ChartNoAxesCombined
              size={42}
              className="text-slate-300"
            />

            <p className="mt-4 text-sm font-medium">
              No outcome data available
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Recorded outcomes will appear here.
            </p>
          </div>
        </section>
      </div>

      <section className="rounded-xl border
        border-slate-200 bg-white p-6">

        <h2 className="font-semibold">
          Priority Patients
        </h2>

        <div className="flex min-h-40 flex-col
          items-center justify-center text-center">

          <ListChecks size={36} className="text-slate-300" />

          <p className="mt-3 text-sm text-slate-500">
            No prioritized patient records available.
          </p>
        </div>
      </section>
    </div>
  )
}
