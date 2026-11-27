
const statusStyles = {
  Pending:
    'border-amber-200 bg-amber-50 text-amber-700',

  Scheduled:
    'border-blue-200 bg-blue-50 text-blue-700',

  Completed:
    'border-green-200 bg-green-50 text-green-700',

  Overdue:
    'border-red-200 bg-red-50 text-red-700',

  Blocked:
    'border-slate-300 bg-slate-100 text-slate-600'
}

export default function TaskStatusBadge({
  status = 'Pending'
}) {
  return (
    <span
      className={`inline-flex items-center gap-2
        whitespace-nowrap rounded-full border
        px-3 py-1 text-xs font-medium
        ${statusStyles[status] || statusStyles.Pending}`}
    >
      <span className="h-1.5 w-1.5 rounded-full
        bg-current"
      />

      {status}
    </span>
  )
}
