import useInView from '../hooks/useInView.js'

const WIDTH = 720
const HEIGHT = 230
const PADDING = { top: 24, right: 18, bottom: 34, left: 44 }

export default function TrendChart({
  points = [],
  title = 'Tendência',
  formatValue = (value) => String(value),
  showSecondary = false,
  secondaryMax = 100,
  color = 'var(--color-brand-500)',
  className = '',
}) {
  const [chartRef, chartInView] = useInView()
  const validPoints = points.filter(
    (point) =>
      point.value !== null &&
      point.value !== undefined &&
      point.value !== '' &&
      Number.isFinite(Number(point.value)),
  )

  if (validPoints.length === 0) {
    return (
      <div
        className={`rounded-2xl bg-white/60 px-4 py-8 text-center text-xs text-ink-500 dark:bg-white/[0.04] dark:text-ink-300 ${className}`}
      >
        Sem dados suficientes para desenhar o gráfico.
      </div>
    )
  }

  const values = validPoints.map((point) => Number(point.value))
  const min = Math.min(...values)
  const max = Math.max(...values)
  const span = max - min || Math.max(Math.abs(max), 1)
  const low = min - span * 0.12
  const high = max + span * 0.12
  const innerWidth = WIDTH - PADDING.left - PADDING.right
  const innerHeight = HEIGHT - PADDING.top - PADDING.bottom
  const step = validPoints.length > 1 ? innerWidth / (validPoints.length - 1) : 0

  function xFor(index) {
    return PADDING.left + (validPoints.length === 1 ? innerWidth / 2 : index * step)
  }

  function yFor(value) {
    return (
      PADDING.top + innerHeight - ((Number(value) - low) / (high - low)) * innerHeight
    )
  }

  const linePath = validPoints
    .map(
      (point, index) =>
        `${index === 0 ? 'M' : 'L'} ${xFor(index).toFixed(2)} ${yFor(point.value).toFixed(2)}`,
    )
    .join(' ')
  const labelEvery = Math.max(1, Math.ceil(validPoints.length / 8))

  return (
    <div ref={chartRef} className={`${className} ${chartInView ? 'chart-in' : ''}`}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-sm font-medium text-ink-950 dark:text-white">{title}</p>
          {showSecondary ? (
            <span className="text-[10px] text-ink-500 dark:text-ink-300">barras: chuva</span>
          ) : null}
        </div>
        <p className="text-[11px] text-ink-500 dark:text-ink-300">
          Máx. {formatValue(max)} · Mín. {formatValue(min)}
        </p>
      </div>

      <div className="overflow-hidden">
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          className="h-auto w-full"
          role="img"
          aria-label={`${title}: máxima de ${formatValue(max)} e mínima de ${formatValue(min)}`}
        >
          {[0, 1, 2, 3].map((index) => {
            const y = PADDING.top + (innerHeight / 3) * index
            return (
              <line
                key={index}
                x1={PADDING.left}
                x2={WIDTH - PADDING.right}
                y1={y}
                y2={y}
                stroke="currentColor"
                className="text-ink-100 dark:text-white/10"
              />
            )
          })}

          {showSecondary
            ? validPoints.map((point, index) => {
                const value = Number(point.secondary)
                if (!Number.isFinite(value)) return null
                const height =
                  (Math.max(0, Math.min(value, secondaryMax)) / secondaryMax) * 38
                return (
                  <rect
                    key={`secondary-${index}`}
                    x={xFor(index) - 4}
                    y={PADDING.top + innerHeight - height}
                    width="8"
                    height={height}
                    rx="2"
                    fill="currentColor"
                    className="trend-bar text-ink-300 dark:text-ink-600"
                    opacity="0.35"
                  />
                )
              })
            : null}

          <path
            d={linePath}
            fill="none"
            stroke={color}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            pathLength={1}
            className="trend-line"
          />

          {validPoints.map((point, index) => (
            <circle
              key={`point-${index}`}
              cx={xFor(index)}
              cy={yFor(point.value)}
              r="2.5"
              fill={color}
            >
              <title>{`${point.label}: ${formatValue(point.value)}`}</title>
            </circle>
          ))}

          {validPoints.map((point, index) =>
            index % labelEvery === 0 ? (
              <text
                key={`label-${index}`}
                x={xFor(index)}
                y={HEIGHT - 10}
                textAnchor="middle"
                className="fill-ink-400 text-[10px]"
              >
                {point.label}
              </text>
            ) : null,
          )}
        </svg>
      </div>
    </div>
  )
}
