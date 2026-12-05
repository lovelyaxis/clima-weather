import {
  ArrowLeft,
  CloudRain,
  Droplets,
  Sun,
  Sunrise,
  Sunset,
  Thermometer,
  Waves,
  Wind,
} from 'lucide-react'
import { useEffect, useRef } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Badge } from '../components/Badge.jsx'
import BeachCard from '../components/BeachCard.jsx'
import Button from '../components/Button.jsx'
import Card from '../components/Card.jsx'
import EmptyState from '../components/EmptyState.jsx'
import ErrorState from '../components/ErrorState.jsx'
import FavoriteButton from '../components/FavoriteButton.jsx'
import { WeatherForecastStrip } from '../components/ForecastStrip.jsx'
import PageHeader from '../components/PageHeader.jsx'
import { DetailSkeleton } from '../components/Skeleton.jsx'
import TrendChart from '../components/TrendChart.jsx'
import WeatherIcon from '../components/WeatherIcon.jsx'
import { useApiQuery } from '../hooks/useApiQuery.js'
import { useUnits } from '../hooks/useUnits.js'
import {
  formatHour,
  formatHourTick,
  formatUpdatedAt,
  pluralize,
} from '../lib/format.js'
import {
  formatRain,
  formatTemperature,
  formatWind,
} from '../lib/units.js'
import { api } from '../services/api.js'

function DetailTile({ icon: Icon, label, value }) {
  return (
    <div className="rounded-xl border border-slate-100 bg-slate-50/60 p-3.5 dark:border-white/5 dark:bg-white/[0.025]">
      <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
        {label}
      </div>
      <p className="mt-1.5 text-sm font-extrabold text-ink-950 dark:text-white">{value}</p>
    </div>
  )
}

export default function CityDetail() {
  const { slug } = useParams()
  const { temperatureUnit, windUnit } = useUnits()
  const { data: city, loading, error, reload } = useApiQuery(`/cities/${slug}`)
  const recordedSlug = useRef(null)

  useEffect(() => {
    if (!city || recordedSlug.current === city.slug) return
    recordedSlug.current = city.slug
    api.post('/history', { cityId: city.id }).catch(() => {})
  }, [city])

  if (loading) {
    return <DetailSkeleton />
  }

  if (error || !city) {
    return (
      <div className="space-y-4">
        <Link
          to="/cidades"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 transition hover:text-ink-950 dark:text-slate-400 dark:hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          Voltar para cidades
        </Link>
        <ErrorState
          title="Cidade não encontrada"
          message={error?.message}
          onRetry={reload}
        />
      </div>
    )
  }

  const current = city.weather?.current
  const today = city.weather?.daily?.[0]
  const hourlyPoints =
    city.weather?.hourly?.map((hour) => ({
      label: formatHourTick(hour.time),
      value: hour.temperature,
      secondary: hour.precipitationProbability,
    })) ?? []

  return (
    <div className="space-y-6">
      <Link
        to="/cidades"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 transition hover:text-ink-950 dark:text-slate-400 dark:hover:text-white"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        Voltar para cidades
      </Link>

      <PageHeader
        eyebrow={city.region}
        title={city.name}
        description={city.description}
        actions={
          <>
            <FavoriteButton type="city" id={city.id} size="md" />
            <Button
              as={Link}
              to={`/praias?cidade=${city.slug}`}
              variant="secondary"
              icon={Waves}
            >
              Praias da cidade
            </Button>
          </>
        }
      />

      {current ? (
        <div className="card overflow-hidden">
          <div
            className="h-1.5 w-full"
            style={{ backgroundColor: city.accent }}
            aria-hidden="true"
          />
          <div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-[1fr_1.05fr] lg:items-center">
            <div>
              <div className="flex items-start gap-5">
                <WeatherIcon
                  condition={current.condition}
                  isDay={current.isDay}
                  size="xl"
                />
                <div>
                  <p className="text-6xl font-extrabold tracking-tighter text-ink-950 dark:text-white">
                    {formatTemperature(current.temperature, temperatureUnit)}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-slate-600 dark:text-slate-300">
                    {current.condition.label}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Sensação de{' '}
                    {formatTemperature(current.apparentTemperature, temperatureUnit)}
                    {today
                      ? ` · ${formatTemperature(today.temperatureMin, temperatureUnit)} a ${formatTemperature(today.temperatureMax, temperatureUnit)}`
                      : ''}
                  </p>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2">
                <Badge tone="brand" dot>
                  {current.isDay ? 'Dia' : 'Noite'}
                </Badge>
                <span className="text-[11px] text-slate-400">
                  Atualizado às {formatUpdatedAt(city.weather.fetchedAt)} · fonte Open-Meteo
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
              <DetailTile
                icon={Thermometer}
                label="Sensação"
                value={formatTemperature(current.apparentTemperature, temperatureUnit)}
              />
              <DetailTile
                icon={Droplets}
                label="Umidade"
                value={`${current.humidity ?? '—'}%`}
              />
              <DetailTile
                icon={Wind}
                label="Vento"
                value={formatWind(current.windSpeed, windUnit)}
              />
              <DetailTile
                icon={CloudRain}
                label="Chuva hoje"
                value={formatRain(today?.precipitationProbabilityMax)}
              />
              <DetailTile
                icon={Sun}
                label="UV máximo"
                value={today?.uvIndexMax ?? '—'}
              />
              <DetailTile
                icon={Sunrise}
                label="Sol"
                value={`${formatHour(today?.sunrise)} · ${formatHour(today?.sunset)}`}
              />
            </div>
          </div>
        </div>
      ) : (
        <ErrorState
          title="Dados de clima indisponíveis"
          message="A Open-Meteo não respondeu agora. Tente atualizar em instantes."
          onRetry={reload}
        />
      )}

      {today ? (
        <Card className="p-5 sm:p-6">
          <div className="mb-4 flex items-center gap-2">
            <Sunset className="h-4 w-4 text-brand-600 dark:text-brand-300" aria-hidden="true" />
            <h2 className="text-sm font-bold text-ink-950 dark:text-white">
              Próximos 7 dias
            </h2>
          </div>
          <WeatherForecastStrip days={city.weather.daily} />
        </Card>
      ) : null}

      {hourlyPoints.length > 0 ? (
        <Card className="p-5 sm:p-6">
          <TrendChart
            points={hourlyPoints}
            title="Temperatura e chance de chuva nas próximas 48h"
            formatValue={(value) => formatTemperature(value, temperatureUnit)}
            showSecondary
            color="var(--color-brand-500)"
          />
          <p className="mt-2 text-[11px] text-slate-400">
            A linha mostra a temperatura; as barras indicam a chance de chuva em cada hora.
          </p>
        </Card>
      ) : null}

      <section>
        <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-ink-950 dark:text-white">
              Praias de {city.name}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {pluralize(city.beaches.length, 'praia com condições do mar', 'praias com condições do mar')}
            </p>
          </div>
          <Link
            to={`/praias?cidade=${city.slug}`}
            className="text-xs font-bold text-brand-700 underline-offset-4 hover:underline dark:text-brand-300"
          >
            Ver todas as praias
          </Link>
        </div>

        {city.beaches.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {city.beaches.map((beach) => (
              <BeachCard key={beach.id} beach={beach} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Waves}
            title="Nenhuma praia cadastrada"
            description="As praias desta cidade ainda não foram adicionadas ao catálogo."
          />
        )}
      </section>
    </div>
  )
}
