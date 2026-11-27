
const styles = {
  High: 'bg-red-50 text-red-700 border-red-200',
  Medium: 'bg-amber-50 text-amber-700 border-amber-200',
  Low: 'bg-green-50 text-green-700 border-green-200',
  'Not Assessed':
    'bg-slate-100 text-slate-600 border-slate-200'
}

export default function RiskBadge({
  level = 'Not Assessed'
}) {
  return (
    <span
      className={`inline-flex whitespace-nowrap
        rounded-full border px-3 py-1 text-xs
        font-medium
        ${styles[level] || styles['Not Assessed']}`}
    >
      {level}
    </span>
  )
}
