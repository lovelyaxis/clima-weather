import { CloudOff } from 'lucide-react'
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
    <Card className="group relative card-interactive">
      <div className="absolute right-3 top-3 z-10">
        <FavoriteButton type="city" id={city.id} size="sm" />
      </div>

      <Link to={`/cidades/${city.slug}`} className="block p-6">
        <p className="eyebrow pr-10">{city.region}</p>
        <h2 className="mt-2 text-[22px] font-semibold tracking-[-0.02em] text-ink-950 dark:text-white">
          {city.name}
        </h2>
        <p className="mt-2 line-clamp-2 min-h-10 text-[13px] leading-5 text-ink-500 dark:text-ink-300">
          {city.description}
        </p>

        {current ? (
          <>
            <div className="mt-9 flex items-center gap-4">
              <WeatherIcon
                condition={current.condition}
                isDay={current.isDay}
                size="lg"
              />
              <div>
                <p className="text-4xl font-semibold tracking-[-0.04em] text-ink-950 dark:text-white">
                  {formatTemperature(current.temperature, temperatureUnit)}
                </p>
                <p className="mt-1 text-[13px] text-ink-500 dark:text-ink-300">
                  {current.condition.label}
                </p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-[12px] text-ink-500 dark:text-ink-300">
              {today ? (
                <span>
                  {formatTemperature(today.temperatureMin, temperatureUnit)} a{' '}
                  {formatTemperature(today.temperatureMax, temperatureUnit)}
                </span>
              ) : null}
              <span>{formatWind(current.windSpeed, windUnit)}</span>
              <span>{formatRain(today?.precipitationProbabilityMax)}</span>
              <span>{pluralize(city.beachCount ?? 0, 'praia', 'praias')}</span>
            </div>

            <p className="mt-7 text-[13px] font-medium text-brand-600 dark:text-brand-300">
              Ver cidade
            </p>
          </>
        ) : (
          <div className="mt-8 flex items-center gap-2 text-[13px] text-ink-500 dark:text-ink-300">
            <CloudOff className="h-4 w-4 shrink-0" strokeWidth={1.7} aria-hidden="true" />
            Condições indisponíveis no momento.
          </div>
        )}
      </Link>
    </Card>
  )
}
