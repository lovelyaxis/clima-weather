import { ArrowLeft } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Badge, SeaStateBadge } from '../components/Badge.jsx'
import Button from '../components/Button.jsx'
import Card from '../components/Card.jsx'
import ErrorState from '../components/ErrorState.jsx'
import FavoriteButton from '../components/FavoriteButton.jsx'
import { MarineForecastStrip } from '../components/ForecastStrip.jsx'
import PageHeader from '../components/PageHeader.jsx'
import RevealGroup from '../components/RevealGroup.jsx'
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

const RATING_TONES = {
  good: 'success',
  moderate: 'warning',
  poor: 'danger',
  unknown: 'neutral',
}

function RatingCard({ ratingKey, rating }) {
  if (!rating) return null

  return (
    <div className="rounded-2xl bg-white/60 p-5 dark:bg-white/[0.04]">
      <div className="flex items-center justify-between gap-3">
        <span className="text-[13px] font-medium text-ink-950 dark:text-white">
          {RATING_LABELS[ratingKey]}
        </span>
        <Badge tone={RATING_TONES[rating.level] ?? 'neutral'}>{rating.label}</Badge>
      </div>
      <p className="mt-2 text-[12px] leading-5 text-ink-500 dark:text-ink-300">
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
      <div className="space-y-8">
        <Link
          to="/praias"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-500 transition-colors hover:text-ink-950 dark:text-ink-300 dark:hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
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
    <RevealGroup className="page-stack">
      <Link
        to="/praias"
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-500 transition-colors hover:text-ink-950 dark:text-ink-300 dark:hover:text-white"
      >
        <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
        Voltar para praias
      </Link>

      <PageHeader
        eyebrow={`${beach.city.name} · ${beach.city.region}`}
        title={beach.name}
        description={beach.description}
        actions={
          <>
            <FavoriteButton type="beach" id={beach.id} size="md" />
            <Button as={Link} to={`/cidades/${beach.city.slug}`} variant="secondary">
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
          <Card className="p-6 sm:p-8 lg:p-10">
            <div className="grid gap-10 lg:grid-cols-[1fr_1fr]">
              <div>
                <p className="eyebrow">Condições do mar agora</p>
                <p className="mt-5 text-6xl font-semibold leading-none tracking-[-0.05em] text-ink-950 sm:text-7xl dark:text-white">
                  {formatWave(current.waveHeight)}
                </p>
                <p className="mt-3 text-[13px] text-ink-500 dark:text-ink-300">
                  altura das ondas
                </p>

                <div className="mt-8 grid grid-cols-2 gap-x-6 gap-y-6">
                  <div>
                    <p className="text-[11px] text-ink-500 dark:text-ink-300">Período</p>
                    <p className="mt-1.5 text-lg font-medium text-ink-950 dark:text-white">
                      {formatDecimal(current.wavePeriod, 1)} s
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-ink-500 dark:text-ink-300">Direção</p>
                    <p className="mt-1.5 text-lg font-medium text-ink-950 dark:text-white">
                      {current.waveDirection?.label ?? '—'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-ink-500 dark:text-ink-300">Água</p>
                    <p className="mt-1.5 text-lg font-medium text-ink-950 dark:text-white">
                      {formatTemperature(current.seaSurfaceTemperature, temperatureUnit)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-ink-500 dark:text-ink-300">Vento</p>
                    <p className="mt-1.5 text-lg font-medium text-ink-950 dark:text-white">
                      {formatWind(weatherCurrent?.windSpeed, windUnit)}
                    </p>
                  </div>
                </div>

                <p className="mt-8 text-[11px] text-ink-500 dark:text-ink-300">
                  Atualizado às {formatUpdatedAt(marine.fetchedAt)} · Open-Meteo Marine
                </p>
              </div>

              <div className="grid gap-3">
                {Object.keys(RATING_LABELS).map((key) => (
                  <RatingCard
                    key={key}
                    ratingKey={key}
                    rating={beach.ratings?.[key]}
                  />
                ))}
              </div>
            </div>
          </Card>

          <div className="grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
            <Card className="p-6 sm:p-8">
              <TrendChart
                points={hourlyPoints}
                title="Altura das ondas nas próximas 48h"
                formatValue={formatWave}
                color="var(--color-brand-500)"
              />
              <p className="mt-4 text-[11px] text-ink-500 dark:text-ink-300">
                A linha mostra a altura prevista das ondas em metros.
              </p>
            </Card>

            <Card className="p-6">
              <h2 className="text-lg font-semibold text-ink-950 dark:text-white">
                Clima em {beach.city.name}
              </h2>
              {weatherCurrent ? (
                <>
                  <div className="mt-5 flex items-center gap-3">
                    <WeatherIcon
                      condition={weatherCurrent.condition}
                      isDay={weatherCurrent.isDay}
                      size="md"
                    />
                    <div>
                      <p className="text-3xl font-semibold tracking-[-0.03em] text-ink-950 dark:text-white">
                        {formatTemperature(weatherCurrent.temperature, temperatureUnit)}
                      </p>
                      <p className="text-[12px] text-ink-500 dark:text-ink-300">
                        {weatherCurrent.condition.label}
                      </p>
                    </div>
                  </div>
                  <div className="mt-5 space-y-2 text-[12px] text-ink-500 dark:text-ink-300">
                    <p className="flex items-center justify-between gap-2">
                      <span>Vento</span>
                      <strong className="font-medium text-ink-900 dark:text-ink-100">
                        {formatWind(weatherCurrent.windSpeed, windUnit)}
                      </strong>
                    </p>
                    <p className="flex items-center justify-between gap-2">
                      <span>Chuva hoje</span>
                      <strong className="font-medium text-ink-900 dark:text-ink-100">
                        {formatRain(today?.precipitationProbabilityMax)}
                      </strong>
                    </p>
                  </div>
                  <Link
                    to={`/cidades/${beach.city.slug}`}
                    className="mt-5 inline-block text-[13px] font-medium text-brand-600 hover:text-brand-700 dark:text-brand-300 dark:hover:text-brand-200"
                  >
                    Ver previsão da cidade
                  </Link>
                </>
              ) : (
                <p className="mt-3 text-[13px] text-ink-500 dark:text-ink-300">
                  Clima da cidade indisponível agora.
                </p>
              )}
            </Card>
          </div>

          {marine.daily?.length > 0 ? (
            <Card className="p-6 sm:p-8">
              <div className="mb-6">
                <h2 className="text-xl font-semibold text-ink-950 dark:text-white">
                  Mar nos próximos 7 dias
                </h2>
                <p className="mt-1 text-[13px] text-ink-500 dark:text-ink-300">
                  Altura, direção e período das ondas.
                </p>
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

      <Card className="p-6 sm:p-8">
        <h2 className="text-[15px] font-medium text-ink-950 dark:text-white">
          Leitura orientativa e maré
        </h2>
        <p className="mt-2 max-w-3xl text-[13px] leading-6 text-ink-500 dark:text-ink-300">
          As classificações de banho, surf e barco combinam altura e período das ondas
          com o vento. Elas não substituem a orientação de salva-vidas ou da Capitania
          dos Portos. A tábua de marés não é fornecida pela Open-Meteo Marine.
        </p>
      </Card>
    </RevealGroup>
  )
}
