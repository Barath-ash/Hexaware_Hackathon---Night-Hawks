
import { Construction } from 'lucide-react'

export default function ModulePlaceholder({
  title,
  description
}) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">{title}</h1>

        <p className="mt-2 text-sm text-slate-500">
          {description}
        </p>
      </div>

      <div className="flex min-h-80 flex-col items-center
        justify-center rounded-xl border border-slate-200
        bg-white p-8 text-center">

        <Construction
          size={48}
          className="text-primary"
        />

        <h2 className="mt-4 text-lg font-semibold">
          Module Under Development
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          This module will be implemented in the
          upcoming development phase.
        </p>
      </div>
    </div>
  )
}
