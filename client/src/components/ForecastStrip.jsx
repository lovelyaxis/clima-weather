import { Droplets, Waves } from 'lucide-react'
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
          className="min-w-[7.5rem] flex-1 rounded-2xl border border-slate-100 bg-white/70 p-3 text-center dark:border-white/5 dark:bg-white/[0.025]"
        >
          <p className="text-[10px] font-bold uppercase tracking-wider text-brand-700 dark:text-brand-300">
            {formatDayLabel(day.date)}
          </p>
          <p className="text-[10px] text-slate-400">{formatDate(day.date)}</p>
          <WeatherIcon
            condition={day.condition}
            size="sm"
            className="mx-auto mt-2.5"
          />
          <p className="mt-2 text-[11px] font-semibold text-ink-900 dark:text-slate-100">
            {formatTemperature(day.temperatureMax, temperatureUnit)}
          </p>
          <p className="text-[10px] text-slate-400">
            {formatTemperature(day.temperatureMin, temperatureUnit)}
          </p>
          <p className="mt-1.5 inline-flex items-center gap-1 text-[10px] font-semibold text-sky-600 dark:text-sky-300">
            <Droplets className="h-3 w-3" aria-hidden="true" />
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
          className="min-w-[8rem] flex-1 rounded-2xl border border-slate-100 bg-white/70 p-3 dark:border-white/5 dark:bg-white/[0.025]"
        >
          <p className="text-[10px] font-bold uppercase tracking-wider text-brand-700 dark:text-brand-300">
            {formatDayLabel(day.date)}
          </p>
          <p className="text-[10px] text-slate-400">{formatDate(day.date)}</p>
          <div className="mt-3 flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-sky-50 text-sky-600 dark:bg-sky-400/10 dark:text-sky-300">
              <Waves className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-extrabold text-ink-950 dark:text-white">
                {formatWave(day.waveHeightMax)}
              </p>
              <p className="text-[10px] text-slate-400">ondas máx.</p>
            </div>
          </div>
          <div className="mt-2.5 flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400">
            <span>
              {day.waveDirectionDominant?.label ?? '—'}{' '}
              {formatDecimal(day.wavePeriodMax, 0)}s
            </span>
          </div>
        </li>
      ))}
    </ul>
  )
}
