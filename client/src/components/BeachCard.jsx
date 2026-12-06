import { CloudOff } from 'lucide-react'
import { Link } from 'react-router-dom'
import { RATING_LABELS } from '../lib/constants.js'
import { formatDecimal } from '../lib/format.js'
import { formatWave, formatWind } from '../lib/units.js'
import { useUnits } from '../hooks/useUnits.js'
import { RatingBadge, SeaStateBadge } from './Badge.jsx'
import Card from './Card.jsx'
import FavoriteButton from './FavoriteButton.jsx'

export default function BeachCard({ beach }) {
  const { windUnit } = useUnits()
  const marine = beach.marine?.current
  const weather = beach.weather?.current
  const ratings = beach.ratings

  return (
    <Card className="group relative card-interactive">
      <div className="absolute right-3 top-3 z-10">
        <FavoriteButton type="beach" id={beach.id} size="sm" />
      </div>

      <Link to={`/praias/${beach.slug}`} className="block p-6">
        <p className="eyebrow pr-10">{beach.city?.name}</p>
        <h2 className="mt-2 text-[22px] font-semibold tracking-[-0.02em] text-ink-950 dark:text-white">
          {beach.name}
        </h2>
        <p className="mt-2 line-clamp-2 min-h-10 text-[13px] leading-5 text-ink-500 dark:text-ink-300">
          {beach.description}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          {beach.seaState ? <SeaStateBadge seaState={beach.seaState} /> : null}
          {beach.bestFor ? <span className="text-[12px] text-ink-500 dark:text-ink-300">{beach.bestFor}</span> : null}
        </div>

        {marine ? (
          <div className="mt-7 grid grid-cols-3 gap-4">
            <div>
              <p className="text-2xl font-semibold tracking-[-0.03em] text-ink-950 dark:text-white">
                {formatWave(marine.waveHeight)}
              </p>
              <p className="mt-1 text-[11px] text-ink-500 dark:text-ink-300">ondas</p>
            </div>
            <div>
              <p className="text-2xl font-semibold tracking-[-0.03em] text-ink-950 dark:text-white">
                {formatWind(weather?.windSpeed, windUnit, { digits: 0 })}
              </p>
              <p className="mt-1 text-[11px] text-ink-500 dark:text-ink-300">vento</p>
            </div>
            <div>
              <p className="text-2xl font-semibold tracking-[-0.03em] text-ink-950 dark:text-white">
                {formatDecimal(marine.seaSurfaceTemperature, 0)}°
              </p>
              <p className="mt-1 text-[11px] text-ink-500 dark:text-ink-300">água</p>
            </div>
          </div>
        ) : (
          <div className="mt-7 flex items-center gap-2 text-[13px] text-ink-500 dark:text-ink-300">
            <CloudOff className="h-4 w-4 shrink-0" strokeWidth={1.7} aria-hidden="true" />
            Condições do mar indisponíveis.
          </div>
        )}

        {ratings ? (
          <div className="mt-5 flex flex-wrap gap-1.5">
            {Object.entries(RATING_LABELS).map(([key, label]) => (
              <RatingBadge key={key} rating={ratings[key]} label={label} />
            ))}
          </div>
        ) : null}

        <div className="mt-6 flex items-center justify-between gap-3 text-[13px]">
          <span className="text-ink-500 dark:text-ink-300">
            {beach.orientation ?? 'Condições atualizadas'}
          </span>
          <span className="font-medium text-brand-600 dark:text-brand-300">
            Ver detalhes
          </span>
        </div>
      </Link>
    </Card>
  )
}
