import {
  ArrowUpRight,
  Droplets,
  MapPin,
  Trash2,
  Waves,
  Wind,
} from 'lucide-react'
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
    <Card className="group relative overflow-hidden card-interactive">
      <div
        className="absolute inset-x-0 top-0 h-1"
        style={{
          backgroundColor: favorite.city?.accent ?? 'var(--color-brand-500)',
        }}
        aria-hidden="true"
      />
      {onRemove ? (
        <button
          type="button"
          onClick={onRemove}
          disabled={removing}
          className="absolute right-4 top-4 z-10 grid h-8 w-8 place-items-center rounded-lg border border-slate-200/80 bg-white/90 text-slate-400 transition hover:border-coral-200 hover:bg-coral-50 hover:text-coral-600 disabled:animate-pulse dark:border-white/10 dark:bg-ink-950/70 dark:text-slate-500 dark:hover:border-coral-400/30 dark:hover:bg-coral-400/10 dark:hover:text-coral-300"
          aria-label={`Remover ${title} dos favoritos`}
          title="Remover dos favoritos"
        >
          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      ) : null}

      <Link to={to} className="block p-5">
        <div className="flex items-center gap-2 pr-10">
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-brand-50 text-brand-700 dark:bg-brand-400/10 dark:text-brand-300">
            {isCity ? (
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Waves className="h-3.5 w-3.5" aria-hidden="true" />
            )}
          </span>
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
            {isCity ? 'Cidade favorita' : 'Praia favorita'}
          </p>
        </div>

        <h2 className="mt-3 flex items-center gap-1.5 text-lg font-extrabold text-ink-950 dark:text-white">
          {title}
          <ArrowUpRight
            className="h-4 w-4 text-slate-300 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand-600 dark:text-slate-600 dark:group-hover:text-brand-300"
            aria-hidden="true"
          />
        </h2>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>

        {isCity ? (
          current ? (
            <div className="mt-4 flex items-center gap-3">
              <WeatherIcon condition={current.condition} isDay={current.isDay} size="md" />
              <div>
                <p className="text-3xl font-extrabold tracking-tight text-ink-950 dark:text-white">
                  {formatTemperature(current.temperature, temperatureUnit)}
                </p>
                <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {current.condition.label}
                </p>
              </div>
            </div>
          ) : null
        ) : marine ? (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <SeaStateBadge seaState={favorite.seaState} />
            <span className="text-xs font-bold text-sky-700 dark:text-sky-300">
              {formatWave(marine.waveHeight)}
            </span>
            <span className="text-[11px] text-slate-400">
              período {formatDecimal(marine.wavePeriod, 1)} s
            </span>
          </div>
        ) : null}

        <div className="mt-4 grid grid-cols-2 gap-2 text-[11px]">
          <span className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
            <Wind className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            {formatWind(current?.windSpeed, windUnit)}
          </span>
          <span className="inline-flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
            <Droplets className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            {formatRain(today?.precipitationProbabilityMax)}
          </span>
        </div>

        {favorite.ratings ? (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {Object.entries(RATING_LABELS).map(([key, label]) => (
              <RatingBadge key={key} rating={favorite.ratings[key]} label={label} />
            ))}
          </div>
        ) : null}

        {favorite.conditionsUnavailable ? (
          <p className="mt-3 rounded-lg bg-slate-50 px-2.5 py-2 text-[11px] text-slate-500 dark:bg-white/[0.03] dark:text-slate-400">
            Algumas condições estão indisponíveis agora.
          </p>
        ) : null}
      </Link>
    </Card>
  )
}
