
import {
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts'

import ChartCard from './ChartCard'

export default function ReviewChart({
  data,
  pendingDischarges,
  approvedDischarges
}) {
  return (
    <ChartCard
      title="Clinical Review Overview"
      description="Current pending plans and historical review decisions"
      link="/reviews"
    >

      <div className="h-64">

        <ResponsiveContainer
          width="100%"
          height="100%"
        >

          <BarChart
            data={data}
            margin={{
              top: 15,
              right: 10,
              left: -20,
              bottom: 5
            }}
          >

            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#E2E8F0"
            />

            <XAxis
              dataKey="name"
              tick={{ fontSize: 11 }}
            />

            <YAxis
              allowDecimals={false}
              tick={{ fontSize: 11 }}
            />

            <Tooltip />

            <Bar
              dataKey="value"
              name="Care Plans"
              radius={[6, 6, 0, 0]}
              barSize={38}
            >

              {data.map(item => (
                <Cell
                  key={item.name}
                  fill={item.color}
                />
              ))}

            </Bar>

          </BarChart>

        </ResponsiveContainer>

      </div>

      <div className="mt-4 grid
        grid-cols-2 gap-3">

        <div className="rounded-lg
          bg-amber-50 p-4">

          <p className="text-xs
            text-amber-700">
            Pending Discharge Reviews
          </p>

          <p className="mt-2 text-2xl
            font-bold text-amber-700">
            {pendingDischarges}
          </p>

        </div>

        <div className="rounded-lg
          bg-green-50 p-4">

          <p className="text-xs
            text-green-700">
            Approved Documents
          </p>

          <p className="mt-2 text-2xl
            font-bold text-green-700">
            {approvedDischarges}
          </p>

        </div>

      </div>

    </ChartCard>
  )
}
