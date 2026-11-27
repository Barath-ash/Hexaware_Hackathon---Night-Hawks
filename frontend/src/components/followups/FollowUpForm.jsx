
import {
  useState,
  useEffect,
  useRef
} from 'react'

import {
  X,
  CalendarDays,
  CheckCircle
} from 'lucide-react'

import useCare from '../../hooks/useCare'

import {
  getIntervention
} from '../../data/interventions'

import {
  toDateTimeInput
} from '../../utils/followups'

export default function FollowUpForm({
  task,
  mode,
  onClose
}) {
  const dialogRef = useRef(null)

  const {
    scheduleTask,
    completeTask
  } = useCare()

  const [form, setForm] = useState({
    assigned_to: task.assigned_to || '',
    due_at: toDateTimeInput(task.due_at),
    scheduled_at: toDateTimeInput(task.scheduled_at),
    notes: mode === 'complete'
      ? ''
      : task.scheduling_notes || ''
  })

  const [error, setError] = useState('')

  const intervention =
    getIntervention(task.intervention_id)

  const completing = mode === 'complete'

  useEffect(() => {
    const dialog = dialogRef.current

    if (dialog && !dialog.open) {
      dialog.showModal()
    }

    return () => {
      if (dialog?.open) {
        dialog.close()
      }
    }
  }, [])

  function handleChange(event) {
    const { name, value } = event.target

    setForm(previous => ({
      ...previous,
      [name]: value
    }))
  }

  function handleSubmit(event) {
    event.preventDefault()
    setError('')

    try {
      if (completing) {
        completeTask(task.id, form.notes)
      } else {
        scheduleTask(task.id, form)
      }

      onClose()
    } catch (error) {
      setError(error.message)
    }
  }

  const inputStyle = `mt-2 w-full rounded-lg
    border border-slate-300 bg-white px-3 py-2.5
    text-sm font-normal outline-none
    focus:border-primary`

  return (
    <dialog
      ref={dialogRef}
      onCancel={event => {
        event.preventDefault()
        onClose()
      }}
      className="m-auto w-[calc(100%-2rem)]
        max-w-xl overflow-hidden rounded-2xl
        border border-slate-200 bg-white
        shadow-2xl backdrop:bg-slate-900/50"
    >

      <form onSubmit={handleSubmit}>

        <div className="flex items-center
          justify-between border-b
          border-slate-200 p-5">

          <div className="flex items-center gap-3">

            <div className="rounded-lg
              bg-teal-50 p-3 text-primary">

              {completing
                ? <CheckCircle size={24} />
                : <CalendarDays size={24} />
              }

            </div>

            <div>
              <h2 className="text-lg font-semibold">
                {completing
                  ? 'Complete Follow-up'
                  : 'Schedule Follow-up'}
              </h2>

              <p className="mt-1 text-xs
                text-slate-500">
                {intervention?.name}
              </p>
            </div>

          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="rounded-lg p-2
              text-slate-500 hover:bg-slate-100"
          >
            <X size={20} />
          </button>

        </div>

        <div className="max-h-[65vh]
          space-y-5 overflow-y-auto p-6">

          <div className="rounded-lg
            bg-slate-50 p-4">

            <p className="text-xs text-slate-500">
              Patient
            </p>

            <p className="mt-1 font-semibold">
              {task.patient_name}
            </p>

            <p className="mt-1 text-xs
              text-slate-500">
              {task.patient_code}
            </p>

          </div>

          {!completing && (
            <>

              <label className="block
                text-sm font-medium">

                Assigned To *

                <input
                  name="assigned_to"
                  value={form.assigned_to}
                  onChange={handleChange}
                  placeholder="Enter coordinator name"
                  required
                  maxLength={100}
                  className={inputStyle}
                />

              </label>

              <label className="block
                text-sm font-medium">

                Due Date & Time *

                <input
                  type="datetime-local"
                  name="due_at"
                  value={form.due_at}
                  onChange={handleChange}
                  required
                  className={inputStyle}
                />

              </label>

              <label className="block
                text-sm font-medium">

                Scheduled Date & Time *

                <input
                  type="datetime-local"
                  name="scheduled_at"
                  value={form.scheduled_at}
                  onChange={handleChange}
                  max={form.due_at || undefined}
                  required
                  className={inputStyle}
                />

              </label>

            </>
          )}

          <label className="block
            text-sm font-medium">

            {completing
              ? 'Completion Notes *'
              : 'Scheduling Notes'}

            <textarea
              name="notes"
              value={form.notes}
              onChange={handleChange}
              required={completing}
              rows={4}
              maxLength={2000}
              placeholder={
                completing
                  ? 'Document the activity outcome...'
                  : 'Add coordination or scheduling details...'
              }
              className={inputStyle}
            />

          </label>

          {completing && (
            <div className="rounded-lg
              bg-amber-50 p-3 text-xs
              leading-relaxed text-amber-800">

              Record completion only when the
              approved activity has actually been
              performed. This is a synthetic
              demonstration workflow.

            </div>
          )}

          {error && (
            <div role="alert" className="rounded-lg
              bg-red-50 p-3 text-sm text-red-700">
              {error}
            </div>
          )}

        </div>

        <div className="flex justify-end gap-3
          border-t border-slate-200 p-5">

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border
              border-slate-300 px-5 py-2.5
              text-sm font-medium text-slate-600"
          >
            Cancel
          </button>

          <button
            type="submit"
            className="rounded-lg bg-primary
              px-5 py-2.5 text-sm font-medium
              text-white hover:bg-primary-dark"
          >
            {completing
              ? 'Mark Completed'
              : 'Save Schedule'}
          </button>

        </div>

      </form>

    </dialog>
  )
}
