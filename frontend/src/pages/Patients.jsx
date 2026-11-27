
import { useState } from 'react'

import {
  Users,
  Activity,
  ClipboardList,
  Search,
  Plus
} from 'lucide-react'

import usePatients from '../hooks/usePatients'
import { departments } from '../data/patients'

import StatCard from '../components/common/StatCard'
import LoadingState from '../components/common/LoadingState'
import ErrorState from '../components/common/ErrorState'
import PatientForm from '../components/patients/PatientForm'
import PatientTable from '../components/patients/PatientTable'

export default function Patients() {
  const {
    patients,
    addPatient,
    updatePatient,
    loading,
    saving,
    error,
    refreshPatients
  } = usePatients()

  const [search, setSearch] = useState('')
  const [department, setDepartment] = useState('All')
  const [risk, setRisk] = useState('All')

  const [showForm, setShowForm] = useState(false)
  const [editingPatient, setEditingPatient] = useState(null)
  const [message, setMessage] = useState('')

  const query = search.trim().toLowerCase()

  const filteredPatients = patients.filter(patient => {
    const matchesSearch =
      patient.name.toLowerCase().includes(query) ||
      patient.patient_code.toLowerCase().includes(query)

    const matchesDepartment =
      department === 'All' ||
      patient.department === department

    const matchesRisk =
      risk === 'All' || patient.risk_level === risk

    return (
      matchesSearch &&
      matchesDepartment &&
      matchesRisk
    )
  })

  const highRisk = patients.filter(
    patient => patient.risk_level === 'High'
  ).length

  const notAssessed = patients.filter(
    patient => patient.risk_score === null
  ).length

  function openAddForm() {
    setEditingPatient(null)
    setShowForm(true)
    setMessage('')
  }

  function openEditForm(patient) {
    setEditingPatient(patient)
    setShowForm(true)
    setMessage('')
  }

  function closeForm() {
    setShowForm(false)
    setEditingPatient(null)
  }

  async function handleSubmit(data) {
    if (editingPatient) {
      await updatePatient(editingPatient.id, data)

      setMessage(
        'Patient record updated successfully.'
      )
    } else {
      await addPatient(data)

      setMessage(
        'Patient registered successfully.'
      )
    }

    closeForm()
  }

  if (loading && !showForm) {
    return (
      <LoadingState message="Loading patient records..." />
    )
  }

  if (error && !patients.length && !showForm) {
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

      <div className="flex flex-wrap items-center
        justify-between gap-4">

        <div>
          <h1 className="text-2xl font-bold lg:text-3xl">
            Patient Management
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Register, manage and review patient information.
          </p>
        </div>

        <button
          onClick={openAddForm}
          disabled={saving}
          className="flex items-center gap-2 rounded-lg
            bg-primary px-5 py-3 text-sm font-medium
            text-white hover:bg-primary-dark
            disabled:opacity-50"
        >
          <Plus size={18} />
          Add Patient
        </button>

      </div>

      <div className="rounded-lg border border-teal-200
        bg-teal-50 p-3 text-sm text-teal-800">

        Patient records are stored in Supabase.
        Use synthetic demonstration records only.
        ML risk prediction integration is pending.

      </div>

      {message && (
        <div role="status" className="rounded-lg
          border border-green-200 bg-green-50
          p-3 text-sm text-green-700">
          {message}
        </div>
      )}

      {error && !showForm && (
        <ErrorState
          message={error}
          onRetry={() =>
            refreshPatients().catch(() => {})
          }
        />
      )}

      <div className="grid gap-5 sm:grid-cols-3">

        <StatCard
          title="Total Patients"
          value={patients.length}
          icon={Users}
          description="Registered demonstration patients"
        />

        <StatCard
          title="Not Assessed"
          value={notAssessed}
          icon={ClipboardList}
          variant="amber"
          description="Awaiting ML assessment"
        />

        <StatCard
          title="High-Risk Patients"
          value={highRisk}
          icon={Activity}
          variant="red"
          description="Identified by risk assessment"
        />

      </div>

      <section className="overflow-hidden rounded-xl
        border border-slate-200 bg-white shadow-sm">

        <div className="flex flex-wrap gap-3 p-5">

          <div className="relative min-w-48 flex-1">

            <Search
              size={18}
              className="absolute left-3 top-3
                text-slate-400"
            />

            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search by patient name or ID..."
              aria-label="Search patients"
              className="w-full rounded-lg border
                border-slate-300 py-2.5 pl-10 pr-4
                text-sm outline-none focus:border-primary"
            />
          </div>

          <select
            value={department}
            onChange={e => setDepartment(e.target.value)}
            aria-label="Filter by department"
            className="rounded-lg border border-slate-300
              bg-white px-4 py-2.5 text-sm"
          >
            <option value="All">All Departments</option>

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
            className="rounded-lg border border-slate-300
              bg-white px-4 py-2.5 text-sm"
          >
            <option value="All">All Risk Levels</option>

            {['High', 'Medium', 'Low', 'Not Assessed']
              .map(level => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
          </select>

        </div>

        <PatientTable
          patients={filteredPatients}
          onEdit={openEditForm}
        />

        <div className="border-t border-slate-200
          px-5 py-4 text-sm text-slate-500">

          Showing {filteredPatients.length} of{' '}
          {patients.length} patients

        </div>

      </section>

      {showForm && (
        <PatientForm
          patient={editingPatient}
          onClose={closeForm}
          onSubmit={handleSubmit}
        />
      )}

    </div>
  )
}
