
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer
} from 'recharts'

import { Activity } from 'lucide-react'

import ChartCard from './ChartCard'

export default function RiskDistribution({
  data,
  total
}) {
  return (
    <ChartCard
      title="Patient Risk Distribution"
      description="Current model-generated risk classifications"
      link="/worklist"
    >

      {!total ? (
        <div className="flex h-64 flex-col
          items-center justify-center">

          <Activity
            size={42}
            className="text-slate-300"
          />

          <p className="mt-3 text-sm
            text-slate-500">
            No patient records available.
          </p>

        </div>
      ) : (
        <>

          <div className="relative h-60">

            <ResponsiveContainer
              width="100%"
              height="100%"
            >

              <PieChart>

                <Pie
                  data={data}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={70}
                  outerRadius={98}
                  paddingAngle={2}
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

            <div className="pointer-events-none
              absolute inset-0 flex flex-col
              items-center justify-center">

              <span className="text-3xl
                font-bold text-slate-900">
                {total}
              </span>

              <span className="text-xs
                text-slate-500">
                Total Patients
              </span>

            </div>

          </div>

          <div className="grid grid-cols-2
            gap-3">

            {data.map(item => (
              <div
                key={item.name}
                className="flex items-center
                  justify-between gap-2
                  rounded-lg bg-slate-50 p-3"
              >

                <div className="flex items-center
                  gap-2">

                  <span
                    className="h-2.5 w-2.5
                      shrink-0 rounded-full"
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

        </>
      )}

    </ChartCard>
  )
}
