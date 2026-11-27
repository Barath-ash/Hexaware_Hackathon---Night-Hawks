
import { useEffect, useRef, useState } from 'react'
import { X, Save, LoaderCircle } from 'lucide-react'

import {
  departments,
  ageGroups,
  emptyPatient
} from '../../data/patients'

const inputStyle = `w-full rounded-lg border
  border-slate-300 bg-white px-3 py-2.5 text-sm
  outline-none focus:border-primary
  focus:ring-2 focus:ring-teal-100`

const numericFields = [
  ['time_in_hospital', 'Length of Stay (Days)', 1],
  ['number_inpatient', 'Previous Inpatient Visits', 0],
  ['number_emergency', 'Previous Emergency Visits', 0],
  ['number_outpatient', 'Previous Outpatient Visits', 0],
  ['num_medications', 'Number of Medications', 0],
  ['num_lab_procedures', 'Laboratory Procedures', 0],
  ['num_procedures', 'Medical Procedures', 0],
  ['number_diagnoses', 'Number of Diagnoses', 1]
]

function Field({ label, children }) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-medium text-slate-700">
        {label}
      </span>
      {children}
    </label>
  )
}

function Section({ title, children }) {
  return (
    <section className="space-y-4">
      <h3 className="border-b border-slate-200
        pb-3 font-semibold text-primary">
        {title}
      </h3>

      <div className="grid gap-4 sm:grid-cols-2">
        {children}
      </div>
    </section>
  )
}

export default function PatientForm({
  patient,
  onClose,
  onSubmit
}) {
  const dialogRef = useRef(null)
  const submittingRef = useRef(false)

  const [form, setForm] = useState(() =>
    Object.fromEntries(
      Object.entries(emptyPatient).map(
        ([key, defaultValue]) => [
          key,
          patient?.[key] ?? defaultValue
        ]
      )
    )
  )

  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    const dialog = dialogRef.current

    if (!dialog.open) {
      dialog.showModal()
    }

    return () => {
      if (dialog.open) dialog.close()
    }
  }, [])

  function handleChange(event) {
    const { name, value, type } = event.target

    setForm(previous => ({
      ...previous,
      [name]: type === 'number' && value !== ''
        ? Number(value)
        : value
    }))
  }

  async function handleSubmit(event) {
    event.preventDefault()

    if (submittingRef.current) return

    setError('')

    if (!form.name.trim()) {
      setError('Patient name is required.')
      return
    }

    if (
      form.discharge_date &&
      form.discharge_date < form.admission_date
    ) {
      setError(
        'Discharge date cannot be before admission date.'
      )
      return
    }

    const payload = {
      ...form,
      name: form.name.trim(),
      admission_type_id: Number(form.admission_type_id),
      discharge_date: form.discharge_date || null,
      diag_1: form.diag_1.trim() || null,
      diag_2: form.diag_2.trim() || null,
      diag_3: form.diag_3.trim() || null,
      clinical_notes: form.clinical_notes.trim()
    }

    for (const [name, label, min] of numericFields) {
      const value = Number(form[name])

      if (
        form[name] === '' ||
        !Number.isInteger(value) ||
        value < min
      ) {
        setError(`${label} must be an integer of at least ${min}.`)
        return
      }

      payload[name] = value
    }

    submittingRef.current = true
    setSubmitting(true)

    try {
      await onSubmit(payload)
    } catch (error) {
      setError(error.message || 'Unable to save patient.')
    } finally {
      submittingRef.current = false
      setSubmitting(false)
    }
  }

  function renderSelect(name, options, required = true) {
    return (
      <select
        name={name}
        value={form[name]}
        onChange={handleChange}
        className={inputStyle}
        required={required}
      >
        <option value="">Select an option</option>

        {options.map(option => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    )
  }

  return (
    <dialog
      ref={dialogRef}
      onCancel={event => {
        event.preventDefault()

        if (!submittingRef.current) {
          onClose()
        }
      }}
      className="fixed inset-0 m-auto w-[95%]
        max-w-4xl max-h-[90vh] overflow-y-auto
        rounded-2xl bg-white p-0 shadow-2xl
        backdrop:bg-slate-900/50"
    >
      <div className="sticky top-0 z-10 flex
        items-center justify-between border-b
        border-slate-200 bg-white px-6 py-5">

        <div>
          <h2 className="text-xl font-bold">
            {patient ? 'Edit Patient' : 'Register Patient'}
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Enter synthetic patient information.
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          disabled={submitting}
          aria-label="Close patient form"
          className="rounded-lg p-2 hover:bg-slate-100
            disabled:opacity-50"
        >
          <X size={22} />
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        <fieldset
          disabled={submitting}
          className="space-y-8 p-6"
        >

          <div className="rounded-lg bg-amber-50
            p-3 text-sm text-amber-800">
            Development preview: use fictional patient
            records only. Do not enter real medical data.
          </div>

          {error && (
            <div role="alert" className="rounded-lg
              bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <Section title="Personal Information">

            <Field label="Patient Name *">
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                className={inputStyle}
                placeholder="Demo Patient"
                maxLength={100}
                required
              />
            </Field>

            <Field label="Age Group *">
              {renderSelect('age_group', ageGroups)}
            </Field>

            <Field label="Gender *">
              {renderSelect('gender', [
                'Male',
                'Female',
                'Unknown/Invalid'
              ])}
            </Field>

            <Field label="Department *">
              {renderSelect('department', departments)}
            </Field>

          </Section>

          <Section title="Admission Details">

            <Field label="Admission Date *">
              <input
                type="date"
                name="admission_date"
                value={form.admission_date}
                onChange={handleChange}
                className={inputStyle}
                required
              />
            </Field>

            <Field label="Expected / Actual Discharge Date">
              <input
                type="date"
                name="discharge_date"
                value={form.discharge_date}
                min={form.admission_date}
                onChange={handleChange}
                className={inputStyle}
              />
            </Field>

            <Field label="Admission Type">
              <select
                name="admission_type_id"
                value={form.admission_type_id}
                onChange={handleChange}
                className={inputStyle}
              >
                <option value={1}>Emergency</option>
                <option value={2}>Urgent</option>
                <option value={3}>Elective</option>
                <option value={5}>Not Available</option>
              </select>
            </Field>

          </Section>

          <Section title="Clinical Information">

            {numericFields.map(([name, label, min]) => (
              <Field key={name} label={label}>
                <input
                  type="number"
                  name={name}
                  value={form[name]}
                  min={min}
                  step={1}
                  onChange={handleChange}
                  className={inputStyle}
                  required
                />
              </Field>
            ))}

            {[
              ['diag_1', 'Primary Diagnosis Code'],
              ['diag_2', 'Secondary Diagnosis Code'],
              ['diag_3', 'Additional Diagnosis Code']
            ].map(([name, label]) => (
              <Field key={name} label={label}>
                <input
                  name={name}
                  value={form[name]}
                  onChange={handleChange}
                  placeholder="e.g. 250.00"
                  maxLength={20}
                  className={inputStyle}
                />
              </Field>
            ))}

          </Section>

          <Section title="Medication Information">

            <Field label="Insulin Status">
              {renderSelect('insulin', [
                'No', 'Steady', 'Up', 'Down'
              ])}
            </Field>

            <Field label="Diabetes Medication Changed">
              <select
                name="change"
                value={form.change}
                onChange={handleChange}
                className={inputStyle}
              >
                <option value="No">No</option>
                <option value="Ch">Changed</option>
              </select>
            </Field>

            <Field label="Diabetes Medication Prescribed">
              {renderSelect('diabetesMed', ['Yes', 'No'])}
            </Field>

          </Section>

          <Field label="Clinical Notes">
            <textarea
              name="clinical_notes"
              value={form.clinical_notes}
              onChange={handleChange}
              rows={4}
              maxLength={2000}
              className={inputStyle}
              placeholder="Additional synthetic clinical information..."
            />
          </Field>

        </fieldset>

        <div className="sticky bottom-0 flex
          justify-end gap-3 border-t border-slate-200
          bg-white px-6 py-4">

          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="rounded-lg border border-slate-300
              px-5 py-2.5 text-sm hover:bg-slate-50
              disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={submitting}
            className="flex items-center gap-2 rounded-lg
              bg-primary px-5 py-2.5 text-sm
              font-medium text-white hover:bg-primary-dark
              disabled:opacity-50"
          >
            {submitting ? (
              <LoaderCircle size={16} className="animate-spin" />
            ) : (
              <Save size={16} />
            )}

            {submitting
              ? 'Saving Patient...'
              : patient
                ? 'Save Changes'
                : 'Register Patient'
            }
          </button>

        </div>
      </form>
    </dialog>
  )
}
