import { Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useUnits } from '../hooks/useUnits.js'
import { RATING_LABELS } from '../lib/constants.js'
import { formatDecimal } from '../lib/format.js'
import {
  formatRain,
  formatTemperature,
  formatWave,
  formatWind,
} from '../lib/units.js'
import { RatingBadge, SeaStateBadge } from './Badge.jsx'
import Card from './Card.jsx'
import WeatherIcon from './WeatherIcon.jsx'

export default function FavoriteCard({ favorite, onRemove, removing = false }) {
  const { temperatureUnit, windUnit } = useUnits()
  const isCity = favorite.type === 'city'
  const title = isCity ? favorite.city?.name : favorite.beach?.name
  const subtitle = isCity ? favorite.city?.region : favorite.city?.name
  const to = isCity
    ? `/cidades/${favorite.city?.slug}`
    : `/praias/${favorite.beach?.slug}`
  const current = favorite.weather?.current
  const marine = favorite.marine?.current
  const today = favorite.weather?.today

  return (
    <Card className="group relative card-interactive">
      {onRemove ? (
        <button
          type="button"
          onClick={onRemove}
          disabled={removing}
          className="absolute right-3 top-3 z-10 grid h-8 w-8 place-items-center rounded-full text-ink-500 transition-colors hover:bg-coral-50 hover:text-coral-600 disabled:opacity-50 dark:hover:bg-coral-400/10 dark:hover:text-coral-300"
          aria-label={`Remover ${title} dos favoritos`}
          title="Remover dos favoritos"
        >
          <Trash2 className="h-3.5 w-3.5" strokeWidth={1.7} aria-hidden="true" />
        </button>
      ) : null}

      <Link to={to} className="block p-6">
        <p className="eyebrow pr-10">
          {isCity ? 'Cidade favorita' : 'Praia favorita'}
        </p>

        <h2 className="mt-2 text-[22px] font-semibold tracking-[-0.02em] text-ink-950 dark:text-white">
          {title}
        </h2>
        <p className="mt-1 text-[13px] text-ink-500 dark:text-ink-300">{subtitle}</p>

        {isCity ? (
          current ? (
            <div className="mt-7 flex items-center gap-4">
              <WeatherIcon condition={current.condition} isDay={current.isDay} size="md" />
              <div>
                <p className="text-3xl font-semibold tracking-[-0.03em] text-ink-950 dark:text-white">
                  {formatTemperature(current.temperature, temperatureUnit)}
                </p>
                <p className="mt-1 text-[12px] text-ink-500 dark:text-ink-300">
                  {current.condition.label}
                </p>
              </div>
            </div>
          ) : null
        ) : marine ? (
          <div className="mt-7 flex flex-wrap items-center gap-2">
            <SeaStateBadge seaState={favorite.seaState} />
            <span className="text-lg font-medium text-ink-950 dark:text-white">
              {formatWave(marine.waveHeight)}
            </span>
            <span className="text-[12px] text-ink-500 dark:text-ink-300">
              período {formatDecimal(marine.wavePeriod, 1)} s
            </span>
          </div>
        ) : null}

        <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[12px] text-ink-500 dark:text-ink-300">
          <span>{formatWind(current?.windSpeed, windUnit)}</span>
          <span>{formatRain(today?.precipitationProbabilityMax)}</span>
        </div>

        {favorite.ratings ? (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {Object.entries(RATING_LABELS).map(([key, label]) => (
              <RatingBadge key={key} rating={favorite.ratings[key]} label={label} />
            ))}
          </div>
        ) : null}

        {favorite.conditionsUnavailable ? (
          <p className="mt-4 text-[12px] text-ink-500 dark:text-ink-300">
            Algumas condições estão indisponíveis agora.
          </p>
        ) : null}
      </Link>
    </Card>
  )
}
