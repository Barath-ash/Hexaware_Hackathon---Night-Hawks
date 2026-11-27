
import { LoaderCircle } from 'lucide-react'

export default function LoadingState({
  message = 'Loading records...'
}) {
  return (
    <div className="flex min-h-72 flex-col
      items-center justify-center rounded-xl
      border border-slate-200 bg-white p-8">

      <LoaderCircle
        size={34}
        className="animate-spin text-primary"
      />

      <p className="mt-4 text-sm text-slate-500">
        {message}
      </p>

    </div>
  )
}
