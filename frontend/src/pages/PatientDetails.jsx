
import { useState } from 'react'

import {
  useParams,
  Link,
  useSearchParams
} from 'react-router-dom'

import {
  ArrowLeft,
  UserRound,
  Pencil,
  CalendarDays,
  Activity,
  Pill,
  Hospital
} from 'lucide-react'

import usePatients from '../hooks/usePatients'

import StatCard from '../components/common/StatCard'
import RiskBadge from '../components/common/RiskBadge'
import LoadingState from '../components/common/LoadingState'
import ErrorState from '../components/common/ErrorState'

import PatientForm from '../components/patients/PatientForm'
import RiskAssessmentPanel from '../components/risk/RiskAssessmentPanel'
import CarePlanPanel from '../components/care/CarePlanPanel'
import DischargePanel from '../components/discharge/DischargePanel'

const tabs = [
  'Overview',
  'Medical History',
  'Risk Assessment',
  'Care Plan',
  'Discharge'
]

const tabKeys = {
  Overview: 'overview',
  'Medical History': 'history',
  'Risk Assessment': 'risk',
  'Care Plan': 'care-plan',
  Discharge: 'discharge'
}

function InfoRow({ label, value }) {
  return (
    <div className="flex items-start justify-between
      gap-4 border-b border-slate-100 py-3 text-sm">

      <span className="text-slate-500">{label}</span>

      <span className="text-right font-medium">
        {value ?? 'Not recorded'}
      </span>
    </div>
  )
}

function InfoCard({ title, children }) {
  return (
    <section className="rounded-xl border
      border-slate-200 bg-white p-6">

      <h2 className="mb-3 font-semibold">{title}</h2>

      {children}
    </section>
  )
}

export default function PatientDetails() {
  const { id } = useParams()

  const {
    getPatient,
    updatePatient,
    loading,
    saving,
    error,
    refreshPatients
  } = usePatients()

  const patient = getPatient(id)

  const [searchParams, setSearchParams] =
    useSearchParams()

  const activeTab =
    tabs.find(
      tab => tabKeys[tab] === searchParams.get('tab')
    ) || 'Overview'

  const [showEdit, setShowEdit] = useState(false)

  function setActiveTab(tab) {
    setSearchParams({ tab: tabKeys[tab] })
  }

  async function handleUpdate(data) {
    await updatePatient(patient.id, data)
    setShowEdit(false)
  }

  if (loading && !showEdit) {
    return (
      <LoadingState message="Loading patient details..." />
    )
  }

  if (error && !patient) {
    return (
      <ErrorState
        message={error}
        onRetry={() =>
          refreshPatients().catch(() => {})
        }
      />
    )
  }

  if (!patient) {
    return (
      <div className="rounded-xl border border-slate-200
        bg-white p-10 text-center">

        <h1 className="text-xl font-semibold">
          Patient Not Found
        </h1>

        <Link
          to="/patients"
          className="mt-4 inline-block text-primary"
        >
          Return to Patient Management
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-6">

      <Link
        to="/patients"
        className="inline-flex items-center gap-2
          text-sm text-slate-500 hover:text-primary"
      >
        <ArrowLeft size={18} />
        Back to Patients
      </Link>

      {error && !showEdit && (
        <ErrorState
          message={error}
          onRetry={() =>
            refreshPatients().catch(() => {})
          }
        />
      )}

      <section className="flex flex-wrap items-center
        justify-between gap-5 rounded-xl border
        border-slate-200 bg-white p-6">

        <div className="flex items-center gap-4">

          <div className="rounded-full bg-teal-50 p-5">
            <UserRound size={32} className="text-primary" />
          </div>

          <div>
            <h1 className="text-2xl font-bold">
              {patient.name}
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              {patient.patient_code} · {patient.gender}
              {' · '}{patient.age_group}
            </p>

            <p className="mt-1 text-sm text-slate-500">
              {patient.department}
            </p>
          </div>

        </div>

        <div className="flex items-center gap-3">

          <RiskBadge level={patient.risk_level} />

          <button
            onClick={() => setShowEdit(true)}
            disabled={saving}
            className="flex items-center gap-2
              rounded-lg border border-slate-300
              px-4 py-2.5 text-sm hover:bg-slate-50
              disabled:opacity-50"
          >
            <Pencil size={16} />
            Edit Patient
          </button>

        </div>

      </section>

      <div className="flex overflow-x-auto rounded-xl
        border border-slate-200 bg-white px-3">

        {tabs.map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`whitespace-nowrap border-b-2
              px-5 py-4 text-sm font-medium
              ${activeTab === tab
                ? 'border-primary text-primary'
                : 'border-transparent text-slate-500'
              }`}
          >
            {tab}
          </button>
        ))}

      </div>

      {activeTab === 'Overview' && (
        <div className="space-y-6">

          <div className="grid gap-4 sm:grid-cols-2
            xl:grid-cols-4">

            <StatCard
              title="Length of Stay"
              value={`${patient.time_in_hospital} days`}
              icon={CalendarDays}
              description="Current hospital encounter"
            />

            <StatCard
              title="Previous Admissions"
              value={patient.number_inpatient}
              icon={Hospital}
              variant="blue"
              description="Previous inpatient visits"
            />

            <StatCard
              title="Medications"
              value={patient.num_medications}
              icon={Pill}
              variant="amber"
              description="Recorded medication count"
            />

            <StatCard
              title="Emergency Visits"
              value={patient.number_emergency}
              icon={Activity}
              variant="red"
              description="Previous emergency visits"
            />

          </div>

          <div className="grid gap-5 xl:grid-cols-2">

            <InfoCard title="Patient Information">
              <InfoRow
                label="Patient ID"
                value={patient.patient_code}
              />

              <InfoRow
                label="Name"
                value={patient.name}
              />

              <InfoRow
                label="Age Group"
                value={patient.age_group}
              />

              <InfoRow
                label="Gender"
                value={patient.gender}
              />

              <InfoRow
                label="Department"
                value={patient.department}
              />
            </InfoCard>

            <InfoCard title="Admission Information">
              <InfoRow
                label="Admission Date"
                value={patient.admission_date}
              />

              <InfoRow
                label="Discharge Date"
                value={patient.discharge_date || 'Pending'}
              />

              <InfoRow
                label="Length of Stay"
                value={`${patient.time_in_hospital} days`}
              />

              <InfoRow
                label="Previous Outpatient Visits"
                value={patient.number_outpatient}
              />

              <InfoRow
                label="Risk Review Status"
                value={patient.review_status}
              />
            </InfoCard>

          </div>

          <InfoCard title="Clinical Notes">
            <p className="whitespace-pre-wrap text-sm
              leading-relaxed text-slate-600">

              {patient.clinical_notes || 'No notes recorded.'}
            </p>
          </InfoCard>

        </div>
      )}

      {activeTab === 'Medical History' && (
        <div className="grid gap-5 xl:grid-cols-2">

          <InfoCard title="Diagnoses">
            <InfoRow
              label="Primary Diagnosis"
              value={patient.diag_1 || 'Not recorded'}
            />

            <InfoRow
              label="Secondary Diagnosis"
              value={patient.diag_2 || 'Not recorded'}
            />

            <InfoRow
              label="Additional Diagnosis"
              value={patient.diag_3 || 'Not recorded'}
            />

            <InfoRow
              label="Total Diagnoses"
              value={patient.number_diagnoses}
            />
          </InfoCard>

          <InfoCard title="Medication Information">
            <InfoRow
              label="Medication Count"
              value={patient.num_medications}
            />

            <InfoRow
              label="Insulin Status"
              value={patient.insulin}
            />

            <InfoRow
              label="Medication Changed"
              value={patient.change === 'Ch' ? 'Yes' : 'No'}
            />

            <InfoRow
              label="Diabetes Medication"
              value={patient.diabetesMed}
            />
          </InfoCard>

          <InfoCard title="Previous Hospital Visits">
            <InfoRow
              label="Inpatient Visits"
              value={patient.number_inpatient}
            />

            <InfoRow
              label="Emergency Visits"
              value={patient.number_emergency}
            />

            <InfoRow
              label="Outpatient Visits"
              value={patient.number_outpatient}
            />
          </InfoCard>

          <InfoCard title="Medical Procedures">
            <InfoRow
              label="Laboratory Procedures"
              value={patient.num_lab_procedures}
            />

            <InfoRow
              label="Medical Procedures"
              value={patient.num_procedures}
            />
          </InfoCard>

        </div>
      )}

      {activeTab === 'Risk Assessment' && (
        <RiskAssessmentPanel patient={patient} />
      )}

      {activeTab === 'Care Plan' && (
        <CarePlanPanel patient={patient} />
      )}

      {activeTab === 'Discharge' && (
        <DischargePanel
          key={patient.id}
          patient={patient}
        />
      )}

      {showEdit && (
        <PatientForm
          patient={patient}
          onClose={() => setShowEdit(false)}
          onSubmit={handleUpdate}
        />
      )}

    </div>
  )
}
