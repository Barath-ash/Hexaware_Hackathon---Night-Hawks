
const variants = {
  teal: 'bg-teal-50 text-teal-600',
  red: 'bg-red-50 text-red-600',
  amber: 'bg-amber-50 text-amber-600',
  blue: 'bg-blue-50 text-blue-600',
  green: 'bg-green-50 text-green-600'
}

export default function StatCard({
  title,
  value,
  icon: Icon,
  variant = 'teal',
  description
}) {
  return (
    <div className="rounded-xl border border-slate-200
      bg-white p-5 shadow-sm">

      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">
          {title}
        </p>

        <div className={`rounded-lg p-3 ${variants[variant]}`}>
          <Icon size={22} />
        </div>
      </div>

      <h2 className="mt-3 text-3xl font-bold">
        {value}
      </h2>

      <p className="mt-2 text-xs text-slate-500">
        {description}
      </p>
    </div>
  )
}
