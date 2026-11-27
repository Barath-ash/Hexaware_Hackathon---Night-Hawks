
import { useState } from 'react'

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts'

import ChartCard from './ChartCard'

export default function DepartmentChart({ data }) {
  const [mode, setMode] = useState('patients')

  return (
    <ChartCard
      title="Department Analytics"
      description="Patient volume and predicted risk by department"
      link="/patients"
    >

      <div className="mb-5 flex flex-wrap gap-2">

        {[
          ['patients', 'Patient Volume'],
          ['risk', 'Risk Distribution']
        ].map(([value, label]) => (
          <button
            key={value}
            onClick={() => setMode(value)}
            className={`rounded-lg px-3 py-2
              text-xs font-medium
              ${mode === value
                ? 'bg-primary text-white'
                : 'bg-slate-100 text-slate-600'
              }`}
          >
            {label}
          </button>
        ))}

      </div>

      {!data.length ? (
        <div className="flex h-64
          items-center justify-center
          text-sm text-slate-500">
          No department records available.
        </div>
      ) : (
        <div
          style={{
            height: Math.max(
              260,
              data.length * 48 + 60
            )
          }}
        >

          <ResponsiveContainer
            width="100%"
            height="100%"
          >

            <BarChart
              data={data}
              layout="vertical"
              margin={{
                top: 5,
                right: 15,
                left: 5,
                bottom: 5
              }}
            >

              <CartesianGrid
                strokeDasharray="3 3"
                horizontal={false}
                stroke="#E2E8F0"
              />

              <XAxis
                type="number"
                allowDecimals={false}
                tick={{ fontSize: 11 }}
              />

              <YAxis
                type="category"
                dataKey="name"
                width={110}
                tick={{ fontSize: 10 }}
              />

              <Tooltip />

              {mode === 'patients' ? (
                <Bar
                  dataKey="total"
                  name="Registered Patients"
                  fill="#0D9488"
                  radius={[0, 5, 5, 0]}
                  barSize={24}
                />
              ) : (
                <>

                  <Legend
                    wrapperStyle={{
                      fontSize: 11
                    }}
                  />

                  <Bar
                    dataKey="high"
                    name="High"
                    stackId="risk"
                    fill="#DC2626"
                  />

                  <Bar
                    dataKey="medium"
                    name="Medium"
                    stackId="risk"
                    fill="#D97706"
                  />

                  <Bar
                    dataKey="low"
                    name="Low"
                    stackId="risk"
                    fill="#16A34A"
                  />

                  <Bar
                    dataKey="notAssessed"
                    name="Not Assessed"
                    stackId="risk"
                    fill="#CBD5E1"
                  />

                </>
              )}

            </BarChart>

          </ResponsiveContainer>

        </div>
      )}

      <p className="mt-3 text-xs
        leading-relaxed text-slate-500">

        Risk distribution represents predicted risk,
        not confirmed readmission outcomes.

      </p>

    </ChartCard>
  )
}
