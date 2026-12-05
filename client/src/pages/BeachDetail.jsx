import {
  Activity,
  ArrowLeft,
  Compass,
  Droplets,
  Sailboat,
  Thermometer,
  Waves,
  Wind,
} from 'lucide-react'
import { useEffect, useRef } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Badge, RatingBadge, SeaStateBadge } from '../components/Badge.jsx'
import Button from '../components/Button.jsx'
import Card from '../components/Card.jsx'
import ErrorState from '../components/ErrorState.jsx'
import FavoriteButton from '../components/FavoriteButton.jsx'
import { MarineForecastStrip } from '../components/ForecastStrip.jsx'
import PageHeader from '../components/PageHeader.jsx'
import { DetailSkeleton } from '../components/Skeleton.jsx'
import TrendChart from '../components/TrendChart.jsx'
import WeatherIcon from '../components/WeatherIcon.jsx'
import { useApiQuery } from '../hooks/useApiQuery.js'
import { useUnits } from '../hooks/useUnits.js'
import { RATING_LABELS } from '../lib/constants.js'
import {
  formatDecimal,
  formatHourTick,
  formatUpdatedAt,
} from '../lib/format.js'
import {
  formatRain,
  formatTemperature,
  formatWave,
  formatWind,
} from '../lib/units.js'
import { api } from '../services/api.js'

const RATING_ICONS = {
  swim: Waves,
  surf: Activity,
  boat: Sailboat,
}

const RATING_STYLES = {
  good: {
    card: 'border-emerald-200/70 bg-emerald-50/70 dark:border-emerald-400/20 dark:bg-emerald-400/10',
    icon: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-400/15 dark:text-emerald-300',
    tone: 'success',
  },
  moderate: {
    card: 'border-amber-200/70 bg-amber-50/70 dark:border-amber-400/20 dark:bg-amber-400/10',
    icon: 'bg-amber-100 text-amber-700 dark:bg-amber-400/15 dark:text-amber-300',
    tone: 'warning',
  },
  poor: {
    card: 'border-coral-200/70 bg-coral-50/70 dark:border-coral-400/20 dark:bg-coral-400/10',
    icon: 'bg-coral-100 text-coral-700 dark:bg-coral-400/15 dark:text-coral-300',
    tone: 'danger',
  },
  unknown: {
    card: 'border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-white/[0.03]',
    icon: 'bg-slate-200 text-slate-500 dark:bg-white/10 dark:text-slate-300',
    tone: 'neutral',
  },
}

function RatingCard({ ratingKey, rating }) {
  if (!rating) return null

  const Icon = RATING_ICONS[ratingKey]
  const style = RATING_STYLES[rating.level] ?? RATING_STYLES.unknown

  return (
    <div className={`rounded-2xl border p-4 ${style.card}`}>
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-2 text-xs font-bold text-ink-950 dark:text-white">
          <span className={`grid h-8 w-8 place-items-center rounded-lg ${style.icon}`}>
            <Icon className="h-4 w-4" aria-hidden="true" />
          </span>
          {RATING_LABELS[ratingKey]}
        </span>
        <Badge tone={style.tone}>{rating.label}</Badge>
      </div>
      <p className="mt-2 text-[11px] leading-5 text-slate-500 dark:text-slate-400">
        {rating.description}
      </p>
    </div>
  )
}

export default function BeachDetail() {
  const { slug } = useParams()
  const { temperatureUnit, windUnit } = useUnits()
  const { data: beach, loading, error, reload } = useApiQuery(`/beaches/${slug}`)
  const recordedSlug = useRef(null)

  useEffect(() => {
    if (!beach || recordedSlug.current === beach.slug) return
    recordedSlug.current = beach.slug
    api
      .post('/history', { cityId: beach.city.id, query: beach.name })
      .catch(() => {})
  }, [beach])

  if (loading) {
    return <DetailSkeleton />
  }

  if (error || !beach) {
    return (
      <div className="space-y-4">
        <Link
          to="/praias"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 transition hover:text-ink-950 dark:text-slate-400 dark:hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Voltar para praias
        </Link>
        <ErrorState
          title="Praia não encontrada"
          message={error?.message}
          onRetry={reload}
        />
      </div>
    )
  }

  const marine = beach.marine
  const current = marine?.current
  const weather = beach.weather
  const weatherCurrent = weather?.current
  const today = weather?.daily?.[0]
  const hourlyPoints =
    marine?.hourly?.map((hour) => ({
      label: formatHourTick(hour.time),
      value: hour.waveHeight,
    })) ?? []

  return (
    <div className="space-y-6">
      <Link
        to="/praias"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 transition hover:text-ink-950 dark:text-slate-400 dark:hover:text-white"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        Voltar para praias
      </Link>

      <PageHeader
        eyebrow={`${beach.city.name} · ${beach.city.region}`}
        title={beach.name}
        description={beach.description}
        actions={
          <>
            <FavoriteButton type="beach" id={beach.id} size="md" />
            <Button
              as={Link}
              to={`/cidades/${beach.city.slug}`}
              variant="secondary"
              icon={Compass}
            >
              Clima da cidade
            </Button>
          </>
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        {beach.seaState ? <SeaStateBadge seaState={beach.seaState} /> : null}
        {beach.bestFor ? <Badge tone="brand">{beach.bestFor}</Badge> : null}
        {beach.orientation ? <Badge tone="neutral">{beach.orientation}</Badge> : null}
      </div>

      {current ? (
        <>
          <div className="card overflow-hidden">
            <div
              className="h-1.5 w-full"
              style={{ backgroundColor: beach.city.accent }}
              aria-hidden="true"
            />
            <div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-[1fr_1fr]">
              <div>
                <p className="eyebrow">Condições do mar agora</p>
                <div className="mt-3 flex items-end gap-3">
                  <span className="grid h-16 w-16 place-items-center rounded-2xl bg-sky-50 text-sky-600 ring-1 ring-sky-200/70 dark:bg-sky-400/10 dark:text-sky-300 dark:ring-sky-400/20">
                    <Waves className="h-8 w-8" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-5xl font-extrabold tracking-tighter text-ink-950 dark:text-white">
                      {formatWave(current.waveHeight)}
                    </p>
                    <p className="mt-0.5 text-xs font-semibold text-slate-500 dark:text-slate-400">
                      altura das ondas
                    </p>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-2.5">
                  <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-3.5 dark:border-white/5 dark:bg-white/[0.025]">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      <Activity className="h-3.5 w-3.5" aria-hidden="true" />
                      Período
                    </div>
                    <p className="mt-1.5 text-sm font-extrabold text-ink-950 dark:text-white">
                      {formatDecimal(current.wavePeriod, 1)} s
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-3.5 dark:border-white/5 dark:bg-white/[0.025]">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                      Direção
                    </div>
                    <p className="mt-1.5 text-sm font-extrabold text-ink-950 dark:text-white">
                      {current.waveDirection?.label ?? '—'}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-3.5 dark:border-white/5 dark:bg-white/[0.025]">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      <Thermometer className="h-3.5 w-3.5" aria-hidden="true" />
                      Água
                    </div>
                    <p className="mt-1.5 text-sm font-extrabold text-ink-950 dark:text-white">
                      {formatTemperature(current.seaSurfaceTemperature, temperatureUnit)}
                    </p>
                  </div>
                  <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-3.5 dark:border-white/5 dark:bg-white/[0.025]">
                    <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      <Wind className="h-3.5 w-3.5" aria-hidden="true" />
                      Vento
                    </div>
                    <p className="mt-1.5 text-sm font-extrabold text-ink-950 dark:text-white">
                      {formatWind(weatherCurrent?.windSpeed, windUnit)}
                    </p>
                  </div>
                </div>

                <p className="mt-4 text-[11px] text-slate-400">
                  Atualizado às {formatUpdatedAt(marine.fetchedAt)} · fonte Open-Meteo Marine
                </p>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-3 lg:grid-cols-1">
                {Object.keys(RATING_LABELS).map((key) => (
                  <RatingCard
                    key={key}
                    ratingKey={key}
                    rating={beach.ratings?.[key]}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
            <Card className="p-5 sm:p-6">
              <TrendChart
                points={hourlyPoints}
                title="Altura das ondas nas próximas 48h"
                formatValue={formatWave}
                color="var(--color-sky-500)"
              />
              <p className="mt-2 text-[11px] text-slate-400">
                A linha mostra a altura prevista das ondas em metros.
              </p>
            </Card>

            <Card className="p-5">
              <h2 className="text-sm font-bold text-ink-950 dark:text-white">
                Clima em {beach.city.name}
              </h2>
              {weatherCurrent ? (
                <>
                  <div className="mt-4 flex items-center gap-3">
                    <WeatherIcon
                      condition={weatherCurrent.condition}
                      isDay={weatherCurrent.isDay}
                      size="md"
                    />
                    <div>
                      <p className="text-3xl font-extrabold tracking-tight text-ink-950 dark:text-white">
                        {formatTemperature(weatherCurrent.temperature, temperatureUnit)}
                      </p>
                      <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        {weatherCurrent.condition.label}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 space-y-2 text-[11px] text-slate-500 dark:text-slate-400">
                    <p className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5">
                        <Wind className="h-3.5 w-3.5" aria-hidden="true" />
                        Vento
                      </span>
                      <strong className="font-bold text-ink-900 dark:text-slate-100">
                        {formatWind(weatherCurrent.windSpeed, windUnit)}
                      </strong>
                    </p>
                    <p className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5">
                        <Droplets className="h-3.5 w-3.5" aria-hidden="true" />
                        Chuva hoje
                      </span>
                      <strong className="font-bold text-ink-900 dark:text-slate-100">
                        {formatRain(today?.precipitationProbabilityMax)}
                      </strong>
                    </p>
                  </div>
                  <Link
                    to={`/cidades/${beach.city.slug}`}
                    className="mt-4 inline-block text-xs font-bold text-brand-700 underline-offset-4 hover:underline dark:text-brand-300"
                  >
                    Ver previsão da cidade
                  </Link>
                </>
              ) : (
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                  Clima da cidade indisponível agora.
                </p>
              )}
            </Card>
          </div>

          {marine.daily?.length > 0 ? (
            <Card className="p-5 sm:p-6">
              <div className="mb-4 flex items-center gap-2">
                <Waves className="h-4 w-4 text-sky-600 dark:text-sky-300" aria-hidden="true" />
                <h2 className="text-sm font-bold text-ink-950 dark:text-white">
                  Mar nos próximos 7 dias
                </h2>
              </div>
              <MarineForecastStrip days={marine.daily} />
            </Card>
          ) : null}
        </>
      ) : (
        <ErrorState
          title="Condições do mar indisponíveis"
          message="A Open-Meteo Marine não respondeu para esta praia agora. Tente atualizar em instantes."
          onRetry={reload}
        />
      )}

      <Card className="flex items-start gap-3 p-4">
        <Waves className="mt-0.5 h-5 w-5 shrink-0 text-sky-600 dark:text-sky-300" aria-hidden="true" />
        <div>
          <p className="text-xs font-bold text-ink-950 dark:text-white">
            Leitura orientativa e maré
          </p>
          <p className="mt-1 text-[11px] leading-5 text-slate-500 dark:text-slate-400">
            As classificações de banho, surf e barco combinam altura e período das ondas
            com o vento. Elas não substituem a orientação de salva-vidas ou da Capitania
            dos Portos. A tábua de marés não é fornecida pela Open-Meteo Marine.
          </p>
        </div>
      </Card>

      <div className="flex flex-wrap gap-2">
        <RatingBadge
          rating={beach.ratings?.swim}
          label="Banho"
          className="px-3 py-1.5 text-[11px]"
        />
        <RatingBadge
          rating={beach.ratings?.surf}
          label="Surf"
          className="px-3 py-1.5 text-[11px]"
        />
        <RatingBadge
          rating={beach.ratings?.boat}
          label="Barco"
          className="px-3 py-1.5 text-[11px]"
        />
      </div>
    </div>
  )
}
