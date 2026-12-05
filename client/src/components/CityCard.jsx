import { ArrowUpRight, CloudOff, Droplets, Waves, Wind } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useUnits } from '../hooks/useUnits.js'
import { pluralize } from '../lib/format.js'
import { formatRain, formatTemperature, formatWind } from '../lib/units.js'
import Card from './Card.jsx'
import FavoriteButton from './FavoriteButton.jsx'
import WeatherIcon from './WeatherIcon.jsx'

export default function CityCard({ city }) {
  const { temperatureUnit, windUnit } = useUnits()
  const current = city.conditions?.current
  const today = city.conditions?.today

  return (
    <Card className="group relative overflow-hidden card-interactive">
      <div
        className="absolute inset-x-0 top-0 h-1"
        style={{ backgroundColor: city.accent }}
        aria-hidden="true"
      />
      <div className="absolute right-4 top-4 z-10">
        <FavoriteButton type="city" id={city.id} size="sm" />
      </div>

      <Link to={`/cidades/${city.slug}`} className="block p-5">
        <p className="eyebrow pr-10">{city.region}</p>
        <h2 className="mt-1 flex items-center gap-1.5 text-lg font-extrabold text-ink-950 dark:text-white">
          {city.name}
          <ArrowUpRight
            className="h-4 w-4 text-slate-300 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand-600 dark:text-slate-600 dark:group-hover:text-brand-300"
            aria-hidden="true"
          />
        </h2>
        <p className="mt-1 line-clamp-2 min-h-10 text-xs leading-5 text-slate-500 dark:text-slate-400">
          {city.description}
        </p>

        {current ? (
          <>
            <div className="mt-5 flex items-center gap-4">
              <WeatherIcon
                condition={current.condition}
                isDay={current.isDay}
                size="lg"
              />
              <div>
                <p className="text-4xl font-extrabold tracking-tight text-ink-950 dark:text-white">
                  {formatTemperature(current.temperature, temperatureUnit)}
                </p>
                <p className="mt-0.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {current.condition.label}
                </p>
                {today ? (
                  <p className="mt-0.5 text-[11px] text-slate-400">
                    {formatTemperature(today.temperatureMin, temperatureUnit)} ·{' '}
                    {formatTemperature(today.temperatureMax, temperatureUnit)}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2.5 dark:bg-white/[0.03]">
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Sensação {formatTemperature(current.apparentTemperature, temperatureUnit)}
              </span>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-600 dark:text-sky-300">
                <Droplets className="h-3.5 w-3.5" aria-hidden="true" />
                {formatRain(today?.precipitationProbabilityMax)}
              </span>
            </div>

            <div className="mt-3 flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <Wind className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                {formatWind(current.windSpeed, windUnit)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Waves className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                {pluralize(city.beachCount ?? 0, 'praia', 'praias')}
              </span>
            </div>
          </>
        ) : (
          <div className="mt-5 flex items-center gap-3 rounded-xl bg-slate-50 px-3 py-4 text-xs text-slate-500 dark:bg-white/[0.03] dark:text-slate-400">
            <CloudOff className="h-5 w-5 shrink-0 text-slate-400" aria-hidden="true" />
            Condições indisponíveis no momento.
          </div>
        )}
      </Link>
    </Card>
  )
}
