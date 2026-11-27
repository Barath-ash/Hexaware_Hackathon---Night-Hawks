
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'

import {
  Users,
  Activity,
  ClipboardCheck,
  CalendarClock,
  CheckCircle,
  FileCheck,
  AlertTriangle,
  BrainCircuit,
  ArrowRight,
  Plus,
  CalendarDays
} from 'lucide-react'

import usePatients from '../hooks/usePatients'
import useCare from '../hooks/useCare'
import useDischarge from '../hooks/useDischarge'

import StatCard from '../components/common/StatCard'
import LoadingState from '../components/common/LoadingState'
import ErrorState from '../components/common/ErrorState'

import RiskDistribution from
  '../components/dashboard/RiskDistribution'

import DepartmentChart from
  '../components/dashboard/DepartmentChart'

import FollowUpChart from
  '../components/dashboard/FollowUpChart'

import ReviewChart from
  '../components/dashboard/ReviewChart'

import PriorityPatients from
  '../components/dashboard/PriorityPatients'

import RecentActivity from
  '../components/dashboard/RecentActivity'

import {
  getDashboardAnalytics
} from '../utils/analytics'

export default function Dashboard() {
  const {
    patients,
    loading,
    error,
    refreshPatients
  } = usePatients()

  const {
    plans,
    reviews,
    tasks,
    auditLogs,
    isTaskCurrent
  } = useCare()

  const {
    documents,
    isDocumentCurrent
  } = useDischarge()

  const [now, setNow] = useState(Date.now)

  useEffect(() => {
    const interval = setInterval(() => {
      setNow(Date.now())
    }, 30000)

    return () => clearInterval(interval)
  }, [])

  // Exclude legacy records that do not belong
  // to patients in the Supabase database.

  const patientIds = new Set(
    patients.map(patient => patient.id)
  )

  const currentPlans = plans.filter(
    plan => patientIds.has(plan.patient_id)
  )

  const currentReviews = reviews.filter(
    review => patientIds.has(review.patient_id)
  )

  const currentTasks = tasks.filter(
    task => patientIds.has(task.patient_id)
  )

  const currentDocuments = documents.filter(
    document => patientIds.has(document.patient_id)
  )

  const analytics = getDashboardAnalytics({
    patients,
    plans: currentPlans,
    reviews: currentReviews,
    tasks: currentTasks,
    documents: currentDocuments,
    isTaskCurrent,
    isDocumentCurrent,
    now
  })

  const assessmentCoverage =
    analytics.totalPatients
      ? Math.round(
          analytics.assessedPatients /
          analytics.totalPatients * 100
        )
      : 0

  if (loading) {
    return (
      <LoadingState message="Loading hospital dashboard..." />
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

      {/* Dashboard Header */}

      <div className="flex flex-wrap
        items-center justify-between gap-4">

        <div>
          <h1 className="text-2xl font-bold
            text-slate-900 lg:text-3xl">

            Hospital Dashboard

          </h1>

          <p className="mt-2 text-sm
            text-slate-500">

            Monitor readmission risk, clinical
            reviews and care coordination.

          </p>
        </div>

        <div className="flex flex-wrap
          items-center gap-3">

          <div className="flex items-center
            gap-2 rounded-lg border
            border-slate-200 bg-white
            px-4 py-3 text-xs text-slate-600">

            <CalendarDays size={17} />

            {new Date(now).toLocaleDateString(
              'en-IN',
              {
                day: 'numeric',
                month: 'short',
                year: 'numeric'
              }
            )}

          </div>

          <Link
            to="/patients"
            className="flex items-center gap-2
              rounded-lg bg-primary px-4 py-3
              text-sm font-medium text-white
              hover:bg-primary-dark"
          >
            <Plus size={17} />
            Manage Patients
          </Link>

        </div>

      </div>

      {/* Development Notice */}

      <div className="flex items-start gap-3
        rounded-xl border border-teal-200
        bg-teal-50 p-4">

        <BrainCircuit
          size={24}
          className="shrink-0 text-primary"
        />

        <div>
          <p className="text-sm font-semibold
            text-teal-800">

            CareBridge AI — Development Preview

          </p>

          <p className="mt-1 text-xs
            leading-relaxed text-teal-700">

            Patient records are retrieved from Supabase.
            Care coordination records remain in browser
            storage until database integration is completed.
            Machine learning integration is pending.
            Not for clinical use.

          </p>
        </div>

      </div>

      {/* Summary Cards */}

      <div className="grid gap-4
        sm:grid-cols-2 xl:grid-cols-3
        2xl:grid-cols-6">

        <StatCard
          title="Total Patients"
          value={analytics.totalPatients}
          icon={Users}
          variant="teal"
          description="Registered patient records"
        />

        <StatCard
          title="High-Risk Patients"
          value={analytics.highRiskPatients}
          icon={Activity}
          variant="red"
          description="High predicted risk"
        />

        <StatCard
          title="Pending Reviews"
          value={analytics.pendingReviews}
          icon={ClipboardCheck}
          variant="amber"
          description="Care plans and discharge drafts"
        />

        <StatCard
          title="Active Follow-ups"
          value={analytics.activeTasks}
          icon={CalendarClock}
          variant="blue"
          description="Awaiting completion"
        />

        <StatCard
          title="Completed Follow-ups"
          value={analytics.completedTasks}
          icon={CheckCircle}
          variant="green"
          description="Recorded completed activities"
        />

        <StatCard
          title="Approved Discharges"
          value={analytics.approvedDischarges}
          icon={FileCheck}
          variant="teal"
          description="Current approved documents"
        />

      </div>

      {/* Overdue Notification */}

      {analytics.overdueTasks > 0 && (
        <div className="flex flex-wrap
          items-center justify-between gap-4
          rounded-xl border border-red-200
          bg-red-50 p-4">

          <div className="flex items-center gap-3">

            <AlertTriangle
              size={24}
              className="text-red-600"
            />

            <div>
              <p className="text-sm font-semibold
                text-red-800">

                {analytics.overdueTasks}
                {' '}Overdue Follow-up Tasks

              </p>

              <p className="mt-1 text-xs text-red-700">

                Review activities that have passed
                their assigned due date.

              </p>
            </div>

          </div>

          <Link
            to="/follow-ups"
            className="flex items-center gap-2
              rounded-lg bg-red-600 px-4 py-2
              text-xs font-medium text-white"
          >
            View Follow-ups
            <ArrowRight size={15} />
          </Link>

        </div>
      )}

      {/* Assessment Coverage */}

      <section className="rounded-xl
        border border-slate-200 bg-white
        p-5 shadow-sm">

        <div className="flex flex-wrap
          items-center justify-between gap-4">

          <div className="flex items-center gap-3">

            <div className="rounded-xl
              bg-teal-50 p-3 text-primary">

              <BrainCircuit size={26} />

            </div>

            <div>
              <h2 className="font-semibold">
                Risk Assessment Coverage
              </h2>

              <p className="mt-1 text-xs text-slate-500">

                {analytics.assessedPatients} of
                {' '}{analytics.totalPatients}
                {' '}patients assessed

              </p>
            </div>

          </div>

          <span className="text-2xl font-bold text-primary">

            {analytics.totalPatients
              ? `${assessmentCoverage}%`
              : '—'}

          </span>

        </div>

        <div className="mt-5 h-3
          overflow-hidden rounded-full bg-slate-100">

          <div
            className="h-full rounded-full
              bg-primary transition-all"
            style={{
              width: `${assessmentCoverage}%`
            }}
          />

        </div>

        <div className="mt-3 flex
          justify-between text-xs text-slate-500">

          <span>
            {analytics.totalPatients -
              analytics.assessedPatients}
            {' '}awaiting assessment
          </span>

          <Link
            to="/worklist"
            className="font-medium text-primary"
          >
            Open Worklist
          </Link>

        </div>

      </section>

      {/* Patient Analytics */}

      <div className="grid gap-5 xl:grid-cols-2">

        <RiskDistribution
          data={analytics.riskDistribution}
          total={analytics.totalPatients}
        />

        <DepartmentChart
          data={analytics.departments}
        />

      </div>

      {/* Coordination Analytics */}

      <div className="grid gap-5 xl:grid-cols-2">

        <FollowUpChart
          data={analytics.followUpDistribution}
          completionRate={analytics.completionRate}
          completed={analytics.completedTasks}
          eligible={analytics.eligibleTasks}
        />

        <ReviewChart
          data={analytics.reviewDistribution}
          pendingDischarges={
            analytics.pendingDischarges
          }
          approvedDischarges={
            analytics.approvedDischarges
          }
        />

      </div>

      {/* Priority Patients */}

      <PriorityPatients
        patients={analytics.priorityPatients}
      />

      {/* Recent Activity */}

      <RecentActivity
        auditLogs={auditLogs}
        patients={patients}
        documents={currentDocuments}
      />

      {/* Footer */}

      <footer className="border-t
        border-slate-200 py-4 text-center
        text-xs text-slate-400">

        CareBridge AI — Intelligent Hospital
        Care Coordination | Proof of Concept

      </footer>

    </div>
  )
}
