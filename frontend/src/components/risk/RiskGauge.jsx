
import {
  riskColors,
  formatRiskScore
} from '../../utils/risk'

export default function RiskGauge({
  score = null,
  level = 'Not Assessed'
}) {
  const assessed =
    typeof score === 'number' &&
    Number.isFinite(score) &&
    score >= 0 &&
    score <= 1

  const color =
    riskColors[level] || riskColors['Not Assessed']

  const radius = 85
  const arcLength = Math.PI * radius

  const progress = assessed
    ? arcLength * score
    : 0

  return (
    <div className="rounded-xl border
      border-slate-200 bg-white p-6">

      <h2 className="font-semibold">
        Readmission Probability
      </h2>

      <p className="mt-1 text-sm text-slate-500">
        Estimated risk within 30 days of discharge
      </p>

      <div className="mx-auto mt-6 max-w-72">

        <svg
          viewBox="0 0 220 150"
          className="w-full"
          role="img"
          aria-label={
            assessed
              ? `Readmission probability ${formatRiskScore(score)}`
              : 'Readmission probability not assessed'
          }
        >
          <path
            d="M 25 115 A 85 85 0 0 1 195 115"
            fill="none"
            stroke="#E2E8F0"
            strokeWidth="16"
            strokeLinecap="round"
          />

          {assessed && score > 0 && (
            <path
              d="M 25 115 A 85 85 0 0 1 195 115"
              fill="none"
              stroke={color}
              strokeWidth="16"
              strokeLinecap="round"
              strokeDasharray={`${progress} ${arcLength}`}
            />
          )}

          <text
            x="110"
            y="95"
            textAnchor="middle"
            fontSize={assessed ? 32 : 22}
            fontWeight="bold"
            fill={color}
          >
            {assessed ? formatRiskScore(score) : '—'}
          </text>

          <text
            x="110"
            y="118"
            textAnchor="middle"
            fontSize="12"
            fill="#64748B"
          >
            {assessed ? `${level} Risk` : 'Not Assessed'}
          </text>

          <text
            x="25"
            y="142"
            fontSize="10"
            textAnchor="middle"
            fill="#64748B"
          >
            0%
          </text>

          <text
            x="195"
            y="142"
            fontSize="10"
            textAnchor="middle"
            fill="#64748B"
          >
            100%
          </text>

        </svg>

      </div>

      <div className="mt-4 rounded-lg
        bg-slate-50 p-3 text-center
        text-xs text-slate-500">

        {assessed
          ? 'Model-generated estimate. Clinical review may be required.'
          : 'No Machine Learning prediction is available.'}

      </div>
    </div>
  )
}
