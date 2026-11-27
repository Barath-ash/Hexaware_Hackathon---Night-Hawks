
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer
} from 'recharts'

import ChartCard from './ChartCard'

export default function FollowUpChart({
  data,
  completionRate,
  completed,
  eligible
}) {
  const total = data.reduce(
    (sum, item) => sum + item.value,
    0
  )

  return (
    <ChartCard
      title="Follow-up Performance"
      description="Approved care coordination activities"
      link="/follow-ups"
    >

      <div className="rounded-xl
        border border-teal-100
        bg-teal-50 p-4">

        <p className="text-xs font-medium
          text-teal-700">
          Follow-up Completion Rate
        </p>

        <div className="mt-2 flex items-end
          justify-between gap-3">

          <span className="text-3xl
            font-bold text-primary">

            {completionRate === null
              ? '—'
              : `${completionRate}%`}

          </span>

          <span className="text-xs
            text-teal-700">

            {completed} of {eligible} completed

          </span>

        </div>

        <div className="mt-3 h-2.5
          overflow-hidden rounded-full
          bg-teal-100">

          <div
            className="h-full rounded-full
              bg-primary transition-all"
            style={{
              width: `${completionRate || 0}%`
            }}
          />

        </div>

      </div>

      {total > 0 ? (
        <div className="h-52">

          <ResponsiveContainer
            width="100%"
            height="100%"
          >

            <PieChart>

              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                innerRadius={55}
                outerRadius={82}
                paddingAngle={3}
                stroke="none"
              >

                {data.map(item => (
                  <Cell
                    key={item.name}
                    fill={item.color}
                  />
                ))}

              </Pie>

              <Tooltip />

            </PieChart>

          </ResponsiveContainer>

        </div>
      ) : (
        <div className="flex h-40
          items-center justify-center
          text-sm text-slate-500">

          No approved follow-up tasks yet.

        </div>
      )}

      <div className="space-y-3">

        {data.map(item => (
          <div
            key={item.name}
            className="flex items-center
              justify-between gap-3"
          >

            <div className="flex items-center
              gap-2">

              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{
                  backgroundColor: item.color
                }}
              />

              <span className="text-xs
                text-slate-600">
                {item.name}
              </span>

            </div>

            <span className="text-sm
              font-semibold">
              {item.value}
            </span>

          </div>
        ))}

      </div>

      <p className="mt-4 text-xs
        text-slate-500">

        Blocked tasks are excluded from the
        completion-rate denominator.

      </p>

    </ChartCard>
  )
}
