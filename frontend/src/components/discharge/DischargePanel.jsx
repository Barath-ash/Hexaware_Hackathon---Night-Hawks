
import { useState } from 'react'

import {
  FileText,
  Sparkles,
  Save,
  Send,
  Printer,
  CheckCircle,
  XCircle,
  History,
  Plus,
  AlertTriangle
} from 'lucide-react'

import useCare from '../../hooks/useCare'
import useDischarge from '../../hooks/useDischarge'

import DischargeDocument from './DischargeDocument'

import {
  emptyInstructions,
  dischargeLanguages,
  dischargeFields
} from '../../data/discharge'

import {
  formatTaskDate
} from '../../utils/followups'

const statusStyles = {
  Draft: 'bg-slate-100 text-slate-600',
  'Pending Review': 'bg-amber-50 text-amber-700',
  Approved: 'bg-green-50 text-green-700',
  Rejected: 'bg-red-50 text-red-700',
  Superseded: 'bg-slate-100 text-slate-500'
}

export default function DischargePanel({ patient }) {
  const {
    demoRole
  } = useCare()

  const {
    getPatientDocuments,
    getPatientTasks,
    isDocumentCurrent,
    saveDraft,
    submitDocument,
    reviewDocument,
    storageError
  } = useDischarge()

  const [language, setLanguage] =
    useState('English')

  const [instructions, setInstructions] =
    useState({ ...emptyInstructions })

  const [selectedId, setSelectedId] =
    useState(null)

  const [editingId, setEditingId] =
    useState(null)

  const [reviewNotes, setReviewNotes] =
    useState('')

  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const documents = getPatientDocuments(patient.id)

  const followUps = getPatientTasks(patient.id)

  const selectedDocument = documents.find(
    document => document.id === selectedId
  )

  const labels = dischargeLanguages[language]

  const isCoordinator =
    demoRole === 'coordinator'

  const isClinician =
    demoRole === 'clinician'

  const documentCurrent =
    selectedDocument
      ? isDocumentCurrent(selectedDocument)
      : false

  const completeForm = Object.values(
    instructions
  ).every(value => value.trim())

  function clearMessages() {
    setMessage('')
    setError('')
  }

  function newDraft() {
    setSelectedId(null)
    setEditingId(null)
    setInstructions({ ...emptyInstructions })
    setReviewNotes('')
    clearMessages()
  }

  function openDocument(document) {
    setSelectedId(document.id)
    setEditingId(null)
    setReviewNotes('')
    clearMessages()
  }

  function editDraft(document) {
    setLanguage(document.language)

    setInstructions({
      ...document.instructions
    })

    setEditingId(document.id)
    setSelectedId(null)
    clearMessages()
  }

  function copyAsNewDraft(document) {
    setLanguage(document.language)

    setInstructions({
      ...document.instructions
    })

    setEditingId(null)
    setSelectedId(null)
    clearMessages()
  }

  function handleSave(event) {
    event.preventDefault()
    clearMessages()

    try {
      const draft = saveDraft({
        patientId: patient.id,
        language,
        instructions,
        documentId: editingId
      })

      setSelectedId(draft.id)
      setEditingId(null)

      setMessage(
        'Discharge draft saved successfully.'
      )
    } catch (error) {
      setError(error.message)
    }
  }

  function handleSubmit() {
    clearMessages()

    try {
      submitDocument(selectedId)

      setMessage(
        'Discharge document submitted for clinical review.'
      )
    } catch (error) {
      setError(error.message)
    }
  }

  function handleReview(decision) {
    clearMessages()

    try {
      reviewDocument(
        selectedId,
        decision,
        reviewNotes
      )

      setReviewNotes('')

      setMessage(
        `Discharge document ${decision.toLowerCase()}.`
      )
    } catch (error) {
      setError(error.message)
    }
  }

  function handlePrint() {
    if (
      selectedDocument?.status !== 'Approved' ||
      !documentCurrent
    ) {
      setError(
        'Only current approved documents can be printed.'
      )

      return
    }

    window.print()
  }

  return (
    <div className="space-y-6">

      <section className="rounded-xl border
        border-slate-200 bg-white p-6">

        <div className="flex flex-wrap
          items-center justify-between gap-4">

          <div className="flex items-center gap-3">

            <div className="rounded-xl
              bg-teal-50 p-3 text-primary">

              <FileText size={28} />

            </div>

            <div>
              <h2 className="text-xl font-semibold">
                Discharge Assistant
              </h2>

              <p className="mt-1 text-sm
                text-slate-500">
                Prepare patient-friendly discharge
                instructions.
              </p>
            </div>

          </div>

          <button
            disabled
            title="Available after Gemini integration"
            className="flex items-center gap-2
              rounded-lg bg-primary px-4 py-3
              text-sm text-white disabled:opacity-50"
          >
            <Sparkles size={17} />
            Generate with AI
          </button>

        </div>

        <div className="mt-5 rounded-lg
          bg-amber-50 p-4 text-sm text-amber-800">

          AI generation is pending integration.
          Enter clinician-provided instructions
          manually for synthetic workflow testing.

        </div>

        <div className="mt-5 flex flex-wrap
          items-center gap-3">

          <span className="text-sm font-medium">
            Authenticated Role
          </span>

          <select
            value={demoRole}
            disabled
            className="rounded-lg border
              border-slate-300 px-3 py-2 text-sm"
          >
            <option value="coordinator">
              Care Coordinator
            </option>

            <option value="clinician">
              Clinician
            </option>
          </select>

          <span className="text-xs text-slate-500">
            Role assigned through Supabase authentication
          </span>

        </div>

      </section>

      {storageError && (
        <div role="alert" className="rounded-lg
          bg-red-50 p-4 text-sm text-red-700">

          Browser storage is unavailable.
          Changes may not persist.

        </div>
      )}

      {message && (
        <div role="status" className="rounded-lg
          bg-green-50 p-4 text-sm text-green-700">

          {message}

        </div>
      )}

      {error && (
        <div role="alert" className="rounded-lg
          bg-red-50 p-4 text-sm text-red-700">

          {error}

        </div>
      )}

      <div className="grid items-start gap-6
        xl:grid-cols-[minmax(0,1fr)_300px]">

        <div className="min-w-0 space-y-5">

          {!selectedDocument ? (
            <form
              onSubmit={handleSave}
              className="rounded-xl border
                border-slate-200 bg-white p-6"
            >

              <div className="flex flex-wrap
                items-center justify-between gap-3">

                <h3 className="font-semibold">
                  {editingId
                    ? 'Edit Discharge Draft'
                    : 'Create Discharge Draft'}
                </h3>

                <span className="rounded-full
                  bg-slate-100 px-3 py-1
                  text-xs text-slate-600">
                  Manual Entry
                </span>

              </div>

              <div className="mt-5">

                <p className="text-sm font-medium">
                  Document Language
                </p>

                <div className="mt-3 flex gap-3">

                  {[
                    ['English', 'English'],
                    ['Tamil', 'தமிழ்']
                  ].map(([value, label]) => (
                    <button
                      key={value}
                      type="button"
                      disabled={
                        !isCoordinator ||
                        (
                          language !== value &&
                          Object.values(instructions)
                            .some(text => text.trim())
                        )
                      }
                      onClick={() => setLanguage(value)}
                      className={`rounded-lg border
                        px-6 py-2.5 text-sm font-medium
                        disabled:opacity-50
                        ${language === value
                          ? 'border-teal-500 bg-teal-50 text-primary'
                          : 'border-slate-200 text-slate-600'
                        }`}
                    >
                      {label}
                    </button>
                  ))}

                </div>

                <p className="mt-2 text-xs
                  text-slate-500">

                  Enter instructions in the selected
                  language. Start a new draft to change
                  language after entering content.

                </p>

              </div>

              <div className="mt-5 rounded-lg
                bg-teal-50 p-4 text-sm text-teal-800">

                {followUps.length} current approved
                follow-up activities will be included
                automatically.

              </div>

              <div className="mt-6 space-y-5">

                {dischargeFields.map(field => (
                  <label
                    key={field.key}
                    className="block text-sm font-medium"
                  >

                    {labels.sections[field.key]} *

                    <textarea
                      value={instructions[field.key]}
                      onChange={event =>
                        setInstructions(previous => ({
                          ...previous,
                          [field.key]: event.target.value
                        }))
                      }
                      required
                      disabled={!isCoordinator}
                      rows={4}
                      maxLength={4000}
                      placeholder={
                        language === 'Tamil'
                          ? 'மருத்துவர் வழங்கிய வழிமுறைகளை உள்ளிடவும்...'
                          : field.placeholder
                      }
                      className="mt-2 w-full rounded-lg
                        border border-slate-300 p-3
                        text-sm font-normal outline-none
                        focus:border-primary
                        disabled:bg-slate-50"
                    />

                  </label>
                ))}

              </div>

              <div className="mt-6 flex flex-wrap
                justify-end gap-3">

                <button
                  type="button"
                  onClick={newDraft}
                  className="rounded-lg border
                    border-slate-300 px-4 py-2.5
                    text-sm text-slate-600"
                >
                  Clear Form
                </button>

                <button
                  type="submit"
                  disabled={
                    !isCoordinator || !completeForm
                  }
                  className="flex items-center gap-2
                    rounded-lg bg-primary px-5 py-2.5
                    text-sm font-medium text-white
                    disabled:opacity-50"
                >
                  <Save size={16} />
                  Save Draft
                </button>

              </div>

            </form>
          ) : (
            <>

              <section className="rounded-xl border
                border-slate-200 bg-white p-5">

                <div className="flex flex-wrap
                  items-center justify-between gap-3">

                  <div>
                    <h3 className="font-semibold">
                      Document Preview
                    </h3>

                    <p className="mt-1 text-xs
                      text-slate-500">
                      Source: {selectedDocument.source}
                      {' · '}
                      {selectedDocument.language}
                    </p>
                  </div>

                  <span className={`rounded-full
                    px-3 py-1 text-xs font-medium
                    ${statusStyles[
                      selectedDocument.status
                    ]}`}>
                    {selectedDocument.status}
                  </span>

                </div>

                {!documentCurrent && (
                  <div className="mt-4 flex
                    items-start gap-3 rounded-lg
                    bg-amber-50 p-3 text-sm
                    text-amber-800">

                    <AlertTriangle
                      size={20}
                      className="shrink-0"
                    />

                    Patient or follow-up information
                    has changed. A revised document
                    is required before release.

                  </div>
                )}

                <div className="mt-4 flex
                  flex-wrap gap-3">

                  {isCoordinator &&
                    selectedDocument.status === 'Draft' && (
                      <>

                        <button
                          onClick={() =>
                            editDraft(selectedDocument)
                          }
                          className="rounded-lg border
                            border-slate-300 px-4 py-2.5
                            text-sm"
                        >
                          Edit Draft
                        </button>

                        <button
                          onClick={handleSubmit}
                          disabled={!documentCurrent}
                          className="flex items-center
                            gap-2 rounded-lg bg-primary
                            px-4 py-2.5 text-sm
                            text-white disabled:opacity-50"
                        >
                          <Send size={16} />
                          Submit for Review
                        </button>

                      </>
                    )}

                  {isCoordinator &&
                    selectedDocument.status !== 'Draft' && (
                      <button
                        onClick={() =>
                          copyAsNewDraft(selectedDocument)
                        }
                        className="rounded-lg border
                          border-slate-300 px-4 py-2.5
                          text-sm"
                      >
                        Create Revised Draft
                      </button>
                    )}

                  {selectedDocument.status === 'Approved' &&
                    documentCurrent && (
                      <button
                        onClick={handlePrint}
                        className="flex items-center gap-2
                          rounded-lg bg-primary
                          px-4 py-2.5 text-sm text-white"
                      >
                        <Printer size={16} />
                        Print / Save PDF
                      </button>
                    )}

                </div>

              </section>

              <DischargeDocument
                document={selectedDocument}
              />

              {selectedDocument.status ===
                'Pending Review' && (
                  <section className="rounded-xl
                    border border-slate-200
                    bg-white p-6">

                    <h3 className="font-semibold">
                      Clinical Approval
                    </h3>

                    <p className="mt-2 text-sm
                      text-slate-500">
                      Verify all instructions before
                      approving the document.
                    </p>

                    <textarea
                      value={reviewNotes}
                      onChange={event =>
                        setReviewNotes(event.target.value)
                      }
                      disabled={
                        !isClinician || !documentCurrent
                      }
                      rows={4}
                      maxLength={2000}
                      placeholder="Enter clinical review notes..."
                      className="mt-4 w-full rounded-lg
                        border border-slate-300 p-3
                        text-sm outline-none
                        focus:border-primary
                        disabled:bg-slate-50"
                    />

                    <div className="mt-4 flex
                      flex-wrap justify-end gap-3">

                      <button
                        onClick={() =>
                          handleReview('Rejected')
                        }
                        disabled={
                          !isClinician ||
                          !documentCurrent ||
                          !reviewNotes.trim()
                        }
                        className="flex items-center gap-2
                          rounded-lg border border-red-200
                          px-4 py-2.5 text-sm text-red-700
                          disabled:opacity-50"
                      >
                        <XCircle size={16} />
                        Reject
                      </button>

                      <button
                        onClick={() =>
                          handleReview('Approved')
                        }
                        disabled={
                          !isClinician ||
                          !documentCurrent ||
                          !reviewNotes.trim()
                        }
                        className="flex items-center gap-2
                          rounded-lg bg-primary
                          px-4 py-2.5 text-sm text-white
                          disabled:opacity-50"
                      >
                        <CheckCircle size={16} />
                        Approve Document
                      </button>

                    </div>

                  </section>
                )}

              {selectedDocument.review_notes && (
                <section className="rounded-xl
                  border border-slate-200
                  bg-white p-5">

                  <h3 className="font-semibold">
                    Review History
                  </h3>

                  <p className="mt-3 text-sm
                    text-slate-600">

                    {selectedDocument.review_notes}

                  </p>

                  <p className="mt-3 text-xs
                    text-slate-500">

                    {selectedDocument.reviewed_by}
                    {' · '}
                    {formatTaskDate(
                      selectedDocument.reviewed_at
                    )}

                  </p>

                </section>
              )}

            </>
          )}

        </div>

        <aside className="rounded-xl border
          border-slate-200 bg-white p-5">

          <div className="flex items-center
            justify-between gap-2">

            <div className="flex items-center gap-2">

              <History
                size={18}
                className="text-primary"
              />

              <h3 className="text-sm font-semibold">
                Document History
              </h3>

            </div>

            <span className="text-xs text-slate-500">
              {documents.length}
            </span>

          </div>

          <button
            onClick={newDraft}
            disabled={!isCoordinator}
            className="mt-4 flex w-full
              items-center justify-center gap-2
              rounded-lg border border-teal-200
              bg-teal-50 px-3 py-2.5
              text-sm font-medium text-primary
              disabled:opacity-50"
          >
            <Plus size={16} />
            New Document
          </button>

          {!documents.length ? (
            <div className="py-10 text-center">

              <FileText
                size={32}
                className="mx-auto text-slate-300"
              />

              <p className="mt-3 text-xs
                text-slate-500">

                No discharge documents yet.

              </p>

            </div>
          ) : (
            <div className="mt-4 space-y-3">

              {documents.map(document => (
                <button
                  key={document.id}
                  onClick={() => openDocument(document)}
                  className={`w-full rounded-lg
                    border p-3 text-left
                    ${selectedId === document.id
                      ? 'border-teal-500 bg-teal-50'
                      : 'border-slate-200 hover:bg-slate-50'
                    }`}
                >

                  <p className="text-sm font-medium">
                    {document.language === 'Tamil'
                      ? 'தமிழ் Document'
                      : 'English Document'}
                  </p>

                  <p className="mt-1 text-xs
                    text-slate-500">

                    {formatTaskDate(document.created_at)}

                  </p>

                  <span className={`mt-3 inline-block
                    rounded-full px-2 py-1
                    text-xs font-medium
                    ${statusStyles[document.status]}`}>

                    {document.status}

                  </span>

                  {!isDocumentCurrent(document) && (
                    <p className="mt-2 text-xs
                      text-amber-700">

                      Outdated document

                    </p>
                  )}

                </button>
              ))}

            </div>
          )}

        </aside>

      </div>

    </div>
  )
}
