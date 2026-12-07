import { ArrowLeft, Waves } from 'lucide-react'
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
import RevealGroup from '../components/RevealGroup.jsx'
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

function DetailTile({ label, value }) {
  return (
    <div>
      <p className="text-[11px] text-ink-500 dark:text-ink-300">{label}</p>
      <p className="mt-1.5 text-lg font-medium tracking-[-0.02em] text-ink-950 dark:text-white">
        {value}
      </p>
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
      <div className="space-y-8">
        <Link
          to="/cidades"
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-500 transition-colors hover:text-ink-950 dark:text-ink-300 dark:hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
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
    <RevealGroup className="page-stack">
      <Link
        to="/cidades"
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-500 transition-colors hover:text-ink-950 dark:text-ink-300 dark:hover:text-white"
      >
        <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.8} aria-hidden="true" />
        Voltar para cidades
      </Link>

      <PageHeader
        eyebrow={city.region}
        title={city.name}
        description={city.description}
        actions={
          <>
            <FavoriteButton type="city" id={city.id} size="md" />
            <Button as={Link} to={`/praias?cidade=${city.slug}`} variant="secondary">
              Praias da cidade
            </Button>
          </>
        }
      />

      {current ? (
        <Card className="p-6 sm:p-8 lg:p-10">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.05fr] lg:items-center">
            <div>
              <div className="flex flex-wrap items-end gap-5">
                <WeatherIcon
                  condition={current.condition}
                  isDay={current.isDay}
                  size="xl"
                />
                <div>
                  <p className="text-7xl font-semibold leading-[0.9] tracking-[-0.055em] text-ink-950 sm:text-8xl dark:text-white">
                    {formatTemperature(current.temperature, temperatureUnit)}
                  </p>
                  <p className="mt-4 text-[17px] font-medium text-ink-950 dark:text-white">
                    {current.condition.label}
                  </p>
                  <p className="mt-1 text-[13px] text-ink-500 dark:text-ink-300">
                    Sensação de{' '}
                    {formatTemperature(current.apparentTemperature, temperatureUnit)}
                    {today
                      ? ` · ${formatTemperature(today.temperatureMin, temperatureUnit)} a ${formatTemperature(today.temperatureMax, temperatureUnit)}`
                      : ''}
                  </p>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Badge tone="brand" dot>
                  {current.isDay ? 'Dia' : 'Noite'}
                </Badge>
                <span className="text-[11px] text-ink-500 dark:text-ink-300">
                  Atualizado às {formatUpdatedAt(city.weather.fetchedAt)} · Open-Meteo
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-x-6 gap-y-7 sm:grid-cols-3">
              <DetailTile
                label="Sensação"
                value={formatTemperature(current.apparentTemperature, temperatureUnit)}
              />
              <DetailTile label="Umidade" value={`${current.humidity ?? '—'}%`} />
              <DetailTile label="Vento" value={formatWind(current.windSpeed, windUnit)} />
              <DetailTile label="Chuva hoje" value={formatRain(today?.precipitationProbabilityMax)} />
              <DetailTile label="UV máximo" value={today?.uvIndexMax ?? '—'} />
              <DetailTile
                label="Sol"
                value={`${formatHour(today?.sunrise)} · ${formatHour(today?.sunset)}`}
              />
            </div>
          </div>
        </Card>
      ) : (
        <ErrorState
          title="Dados de clima indisponíveis"
          message="A Open-Meteo não respondeu agora. Tente atualizar em instantes."
          onRetry={reload}
        />
      )}

      {today ? (
        <Card className="p-6 sm:p-8">
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-ink-950 dark:text-white">
              Próximos 7 dias
            </h2>
            <p className="mt-1 text-[13px] text-ink-500 dark:text-ink-300">
              Temperatura, condição e chance de chuva.
            </p>
          </div>
          <WeatherForecastStrip days={city.weather.daily} />
        </Card>
      ) : null}

      {hourlyPoints.length > 0 ? (
        <Card className="p-6 sm:p-8">
          <TrendChart
            points={hourlyPoints}
            title="Temperatura e chance de chuva nas próximas 48h"
            formatValue={(value) => formatTemperature(value, temperatureUnit)}
            showSecondary
            color="var(--color-brand-500)"
          />
          <p className="mt-4 text-[11px] text-ink-500 dark:text-ink-300">
            A linha mostra a temperatura; as barras indicam a chance de chuva em cada hora.
          </p>
        </Card>
      ) : null}

      <section>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-ink-950 dark:text-white">
              Praias de {city.name}
            </h2>
            <p className="mt-1 text-[13px] text-ink-500 dark:text-ink-300">
              {pluralize(city.beaches.length, 'praia com condições do mar', 'praias com condições do mar')}
            </p>
          </div>
          <Link
            to={`/praias?cidade=${city.slug}`}
            className="text-[13px] font-medium text-brand-600 hover:text-brand-700 dark:text-brand-300 dark:hover:text-brand-200"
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
    </RevealGroup>
  )
}
