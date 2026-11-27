
import {
  AlertCircle,
  RefreshCw
} from 'lucide-react'

export default function ErrorState({
  message,
  onRetry
}) {
  return (
    <div
      role="alert"
      className="rounded-xl border
        border-red-200 bg-red-50 p-6"
    >

      <div className="flex items-center gap-3">

        <AlertCircle
          size={24}
          className="shrink-0 text-red-600"
        />

        <h3 className="font-semibold text-red-800">
          Unable to Load Records
        </h3>

      </div>

      <p className="mt-3 text-sm text-red-700">
        {message}
      </p>

      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-4 flex items-center gap-2
            rounded-lg border border-red-200
            bg-white px-4 py-2 text-sm
            font-medium text-red-700"
        >
          <RefreshCw size={16} />
          Try Again
        </button>
      )}

    </div>
  )
}
