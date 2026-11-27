
import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'

export default function ChartCard({
  title,
  description,
  link,
  children
}) {
  return (
    <section className="min-w-0 rounded-xl
      border border-slate-200 bg-white
      p-5 shadow-sm">

      <div className="flex items-start
        justify-between gap-3">

        <div>
          <h2 className="font-semibold
            text-slate-900">
            {title}
          </h2>

          {description && (
            <p className="mt-1 text-xs
              leading-relaxed text-slate-500">
              {description}
            </p>
          )}
        </div>

        {link && (
          <Link
            to={link}
            aria-label={`Open ${title}`}
            className="rounded-lg border
              border-slate-200 p-2
              text-slate-500 hover:text-primary"
          >
            <ArrowUpRight size={16} />
          </Link>
        )}

      </div>

      <div className="mt-5">
        {children}
      </div>

    </section>
  )
}

