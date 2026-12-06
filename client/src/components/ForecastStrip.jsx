import { useUnits } from '../hooks/useUnits.js'
import { formatDate, formatDayLabel, formatDecimal } from '../lib/format.js'
import { formatRain, formatTemperature, formatWave } from '../lib/units.js'
import WeatherIcon from './WeatherIcon.jsx'

export function WeatherForecastStrip({ days = [], className = '' }) {
  const { temperatureUnit } = useUnits()

  if (days.length === 0) return null

  return (
    <ul
      className={`no-scrollbar flex gap-2 overflow-x-auto pb-1 ${className}`}
      aria-label="Previsão dos próximos dias"
    >
      {days.map((day) => (
        <li
          key={day.date}
          className="min-w-[7.5rem] flex-1 rounded-[18px] bg-white/60 p-4 text-center dark:bg-white/[0.04]"
        >
          <p className="text-[11px] font-medium text-ink-500 dark:text-ink-300">
            {formatDayLabel(day.date)}
          </p>
          <p className="text-[10px] text-ink-500 dark:text-ink-300">{formatDate(day.date)}</p>
          <WeatherIcon
            condition={day.condition}
            size="sm"
            className="mx-auto mt-3"
          />
          <p className="mt-3 text-[15px] font-medium text-ink-950 dark:text-white">
            {formatTemperature(day.temperatureMax, temperatureUnit)}
          </p>
          <p className="text-[12px] text-ink-500 dark:text-ink-300">
            {formatTemperature(day.temperatureMin, temperatureUnit)}
          </p>
          <p className="mt-2 text-[11px] text-ink-500 dark:text-ink-300">
            {formatRain(day.precipitationProbabilityMax)}
          </p>
        </li>
      ))}
    </ul>
  )
}

export function MarineForecastStrip({ days = [], className = '' }) {
  if (days.length === 0) return null

  return (
    <ul
      className={`no-scrollbar flex gap-2 overflow-x-auto pb-1 ${className}`}
      aria-label="Previsão do mar para os próximos dias"
    >
      {days.map((day) => (
        <li
          key={day.date}
          className="min-w-[8rem] flex-1 rounded-[18px] bg-white/60 p-4 dark:bg-white/[0.04]"
        >
          <p className="text-[11px] font-medium text-ink-500 dark:text-ink-300">
            {formatDayLabel(day.date)}
          </p>
          <p className="text-[10px] text-ink-500 dark:text-ink-300">{formatDate(day.date)}</p>
          <p className="mt-4 text-xl font-medium tracking-[-0.02em] text-ink-950 dark:text-white">
            {formatWave(day.waveHeightMax)}
          </p>
          <p className="text-[11px] text-ink-500 dark:text-ink-300">ondas máx.</p>
          <p className="mt-2 text-[11px] text-ink-500 dark:text-ink-300">
            {day.waveDirectionDominant?.label ?? '—'}{' '}
            {formatDecimal(day.wavePeriodMax, 0)}s
          </p>
        </li>
      ))}
    </ul>
  )
}
