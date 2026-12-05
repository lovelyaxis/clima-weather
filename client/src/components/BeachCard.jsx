import {
  ArrowUpRight,
  CloudOff,
  Thermometer,
  Waves,
  Wind,
} from 'lucide-react'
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
    <Card className="group relative overflow-hidden card-interactive">
      <div
        className="absolute inset-x-0 top-0 h-1"
        style={{ backgroundColor: beach.city?.accent ?? 'var(--color-brand-500)' }}
        aria-hidden="true"
      />
      <div className="absolute right-4 top-4 z-10">
        <FavoriteButton type="beach" id={beach.id} size="sm" />
      </div>

      <Link to={`/praias/${beach.slug}`} className="block p-5">
        <p className="eyebrow pr-10">{beach.city?.name}</p>
        <h2 className="mt-1 flex items-center gap-1.5 text-lg font-extrabold text-ink-950 dark:text-white">
          {beach.name}
          <ArrowUpRight
            className="h-4 w-4 text-slate-300 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand-600 dark:text-slate-600 dark:group-hover:text-brand-300"
            aria-hidden="true"
          />
        </h2>
        <p className="mt-1 line-clamp-2 min-h-10 text-xs leading-5 text-slate-500 dark:text-slate-400">
          {beach.description}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          {beach.seaState ? <SeaStateBadge seaState={beach.seaState} /> : null}
          {beach.bestFor ? (
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-semibold text-slate-500 dark:bg-white/5 dark:text-slate-400">
              {beach.bestFor}
            </span>
          ) : null}
        </div>

        {marine ? (
          <div className="mt-5 grid grid-cols-3 gap-2">
            <div className="rounded-xl bg-sky-50 p-2.5 text-center dark:bg-sky-400/10">
              <Waves className="mx-auto h-4 w-4 text-sky-600 dark:text-sky-300" aria-hidden="true" />
              <p className="mt-1 text-sm font-extrabold text-ink-950 dark:text-white">
                {formatWave(marine.waveHeight)}
              </p>
              <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                ondas
              </p>
            </div>
            <div className="rounded-xl bg-slate-50 p-2.5 text-center dark:bg-white/[0.03]">
              <Wind className="mx-auto h-4 w-4 text-slate-500 dark:text-slate-300" aria-hidden="true" />
              <p className="mt-1 text-sm font-extrabold text-ink-950 dark:text-white">
                {formatWind(weather?.windSpeed, windUnit, { digits: 0 })}
              </p>
              <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                vento
              </p>
            </div>
            <div className="rounded-xl bg-coral-50 p-2.5 text-center dark:bg-coral-400/10">
              <Thermometer className="mx-auto h-4 w-4 text-coral-500 dark:text-coral-300" aria-hidden="true" />
              <p className="mt-1 text-sm font-extrabold text-ink-950 dark:text-white">
                {formatDecimal(marine.seaSurfaceTemperature, 0)}°
              </p>
              <p className="text-[9px] font-bold uppercase tracking-wider text-slate-400">
                água
              </p>
            </div>
          </div>
        ) : (
          <div className="mt-5 flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-3 text-xs text-slate-500 dark:bg-white/[0.03] dark:text-slate-400">
            <CloudOff className="h-4 w-4 shrink-0" aria-hidden="true" />
            Condições do mar indisponíveis.
          </div>
        )}

        {ratings ? (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {Object.entries(RATING_LABELS).map(([key, label]) => (
              <RatingBadge key={key} rating={ratings[key]} label={label} />
            ))}
          </div>
        ) : null}

        <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-[11px] dark:border-white/5">
          <span className="font-semibold text-slate-500 dark:text-slate-400">
            {beach.orientation ?? 'Condições atualizadas'}
          </span>
          <span className="font-bold text-brand-700 dark:text-brand-300">
            Ver detalhes
          </span>
        </div>
      </Link>
    </Card>
  )
}
