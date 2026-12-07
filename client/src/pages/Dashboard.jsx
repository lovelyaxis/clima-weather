import {
  BellRing,
  CircleAlert,
  CircleCheck,
  Clock,
  CloudSun,
  Heart,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge } from '../components/Badge.jsx'
import Button from '../components/Button.jsx'
import Card from '../components/Card.jsx'
import CityCard from '../components/CityCard.jsx'
import CountUp from '../components/CountUp.jsx'
import EmptyState from '../components/EmptyState.jsx'
import ErrorState from '../components/ErrorState.jsx'
import FavoriteButton from '../components/FavoriteButton.jsx'
import FavoriteCard from '../components/FavoriteCard.jsx'
import { WeatherForecastStrip } from '../components/ForecastStrip.jsx'
import PageHeader from '../components/PageHeader.jsx'
import RevealGroup from '../components/RevealGroup.jsx'
import { Skeleton, StatsSkeleton } from '../components/Skeleton.jsx'
import StatCard from '../components/StatCard.jsx'
import WeatherIcon from '../components/WeatherIcon.jsx'
import { useApiQuery } from '../hooks/useApiQuery.js'
import { useAuth } from '../hooks/useAuth.js'
import { useUnits } from '../hooks/useUnits.js'
import {
  formatHour,
  formatLongDate,
  formatNumber,
  formatUpdatedAt,
  getFirstName,
  pluralize,
} from '../lib/format.js'
import { formatRain, formatTemperature, formatWind } from '../lib/units.js'

function getGreeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Bom dia'
  if (hour < 18) return 'Boa tarde'
  return 'Boa noite'
}

function AlertMatch({ match, windUnit }) {
  const actual =
    match.type === 'rain'
      ? formatRain(match.actual)
      : match.type === 'wind'
        ? formatWind(match.actual, windUnit)
        : `${Number(match.actual).toFixed(1).replace('.', ',')} m`

  return (
    <span className="text-[11px] font-medium text-coral-700 dark:text-coral-300">
      {match.label} {actual}
    </span>
  )
}

export default function Dashboard() {
  const { user } = useAuth()
  const { temperatureUnit, windUnit } = useUnits()
  const { data, loading, error, reload } = useApiQuery('/dashboard')

  const header = (
    <PageHeader
      eyebrow={formatLongDate()}
      title={`${getGreeting()}, ${getFirstName(user?.name)}.`}
      description="O pulso do clima e do mar no Litoral Norte, com os seus favoritos e alertas em primeiro plano."
      actions={
        <>
          <Button as={Link} to="/praias" variant="secondary">
            Ver praias
          </Button>
          <Button as={Link} to="/cidades">
            Explorar cidades
          </Button>
        </>
      }
    />
  )

  if (loading) {
    return (
      <div className="page-stack">
        {header}
        <Skeleton className="h-80 w-full rounded-[28px]" />
        <StatsSkeleton />
        <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
          <div className="grid gap-4 sm:grid-cols-2">
            <Skeleton className="h-56 w-full rounded-[22px]" />
            <Skeleton className="h-56 w-full rounded-[22px]" />
          </div>
          <Skeleton className="h-64 w-full rounded-[22px]" />
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="page-stack">
        {header}
        <ErrorState message={error.message} onRetry={reload} />
      </div>
    )
  }

  const { summary, favorites, alerts, recentSearches, cities } = data
  const favoriteCity = favorites.find(
    (favorite) => favorite.type === 'city' && favorite.weather?.current,
  )
  const overviewCity = cities.find((city) => city.conditions?.current) ?? cities[0]

  const heroCity = favoriteCity
    ? {
        id: favoriteCity.city.id,
        name: favoriteCity.city.name,
        slug: favoriteCity.city.slug,
        region: favoriteCity.city.region,
        accent: favoriteCity.city.accent,
        current: favoriteCity.weather.current,
        today: favoriteCity.weather.today,
        daily: favoriteCity.weather.daily ?? [],
        fetchedAt: favoriteCity.weather.fetchedAt,
      }
    : overviewCity?.conditions?.current
      ? {
          id: overviewCity.id,
          name: overviewCity.name,
          slug: overviewCity.slug,
          region: overviewCity.region,
          accent: overviewCity.accent,
          current: overviewCity.conditions.current,
          today: overviewCity.conditions.today,
          daily: overviewCity.conditions.daily ?? [],
          fetchedAt: overviewCity.conditions.fetchedAt,
        }
      : null

  const triggeredAlerts = alerts.filter((alert) => alert.triggered)
  const activeAlerts = alerts.filter((alert) => alert.active)

  const heroStats = heroCity
    ? [
        { label: 'Vento', value: formatWind(heroCity.current.windSpeed, windUnit) },
        {
          label: 'Chuva hoje',
          value: formatRain(heroCity.today?.precipitationProbabilityMax),
        },
        { label: 'Nascer do sol', value: formatHour(heroCity.today?.sunrise) },
        { label: 'Pôr do sol', value: formatHour(heroCity.today?.sunset) },
        { label: 'UV máximo', value: heroCity.today?.uvIndexMax ?? '—' },
        {
          label: 'Direção do vento',
          value: heroCity.current.windDirection?.label ?? '—',
        },
      ]
    : []

  return (
    <div className="page-stack">
      {header}

      {heroCity ? (
        <RevealGroup as="section" className="rounded-[28px] bg-surface px-6 py-10 sm:px-10 lg:px-14 lg:py-14 dark:bg-surface-dark">
          <div className="grid gap-12 lg:grid-cols-[1.12fr_0.88fr] lg:items-center">
            <div>
              <p className="eyebrow">
                {heroCity.region} · agora
              </p>

              <div className="mt-8 flex flex-wrap items-end gap-6">
                <WeatherIcon
                  condition={heroCity.current.condition}
                  isDay={heroCity.current.isDay}
                  size="xl"
                />
                <div>
                  <p className="text-7xl font-semibold leading-[0.9] tracking-[-0.055em] text-ink-950 sm:text-8xl dark:text-white">
                    {formatTemperature(heroCity.current.temperature, temperatureUnit)}
                  </p>
                  <p className="mt-4 text-[17px] font-medium text-ink-950 dark:text-white">
                    {heroCity.current.condition.label}
                  </p>
                  <p className="mt-1 text-[13px] text-ink-500 dark:text-ink-300">
                    Sensação de{' '}
                    {formatTemperature(heroCity.current.apparentTemperature, temperatureUnit)}
                    {heroCity.today
                      ? ` · ${formatTemperature(heroCity.today.temperatureMin, temperatureUnit)} a ${formatTemperature(heroCity.today.temperatureMax, temperatureUnit)}`
                      : ''}
                  </p>
                </div>
              </div>

              <div className="mt-9 flex flex-wrap items-center gap-3">
                <Button as={Link} to={`/cidades/${heroCity.slug}`}>
                  Previsão completa
                </Button>
                <FavoriteButton type="city" id={heroCity.id} size="sm" />
                <span className="text-[11px] text-ink-500 dark:text-ink-300">
                  Atualizado às {formatUpdatedAt(heroCity.fetchedAt)}
                </span>
              </div>
            </div>

            <dl className="grid grid-cols-2 gap-x-8 gap-y-7 border-t border-black/5 pt-8 lg:border-t-0 lg:pt-0 dark:border-white/10">
              {heroStats.map(({ label, value }) => (
                <div key={label}>
                  <dt className="text-[11px] text-ink-500 dark:text-ink-300">{label}</dt>
                  <dd className="mt-1.5 text-xl font-medium tracking-[-0.02em] text-ink-950 dark:text-white">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </RevealGroup>
      ) : (
        <EmptyState
          icon={CloudSun}
          title="Ainda não há dados de clima"
          description="Tente atualizar a página em instantes. A previsão depende da Open-Meteo."
          action={
            <Button variant="secondary" size="sm" onClick={reload}>
              Tentar novamente
            </Button>
          }
        />
      )}

      <RevealGroup className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Cidades favoritas"
          value={<CountUp value={summary.favoriteCities} format={formatNumber} />}
          caption={`${summary.cities} cidades no Litoral Norte`}
        />
        <StatCard
          label="Praias favoritas"
          value={<CountUp value={summary.favoriteBeaches} format={formatNumber} />}
          caption={`${summary.beaches} praias monitoradas`}
        />
        <StatCard
          label="Alertas ativos"
          value={<CountUp value={summary.activeAlerts} format={formatNumber} />}
          caption="Verificações em andamento"
        />
        <StatCard
          label="Alertas disparados"
          value={<CountUp value={summary.triggeredAlerts} format={formatNumber} />}
          caption={
            summary.triggeredAlerts > 0
              ? 'Veja o que merece atenção'
              : 'Tudo dentro dos limites'
          }
        />
      </RevealGroup>

      {heroCity && heroCity.daily.length > 0 ? (
        <RevealGroup>
          <Card className="p-6 sm:p-8">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-ink-950 dark:text-white">
                Próximos 7 dias em {heroCity.name}
              </h2>
              <p className="mt-1 text-[13px] text-ink-500 dark:text-ink-300">
                Temperatura, condição e chance de chuva.
              </p>
            </div>
            <Link
              to={`/cidades/${heroCity.slug}`}
              className="text-[13px] font-medium text-brand-600 hover:text-brand-700 dark:text-brand-300 dark:hover:text-brand-200"
            >
              Ver cidade
            </Link>
          </div>
          <WeatherForecastStrip days={heroCity.daily} />
        </Card>
        </RevealGroup>
      ) : null}

      <div className="grid gap-14 xl:grid-cols-[1.2fr_0.8fr] xl:gap-10">
        <section>
          <div className="mb-5 flex items-end justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-ink-950 dark:text-white">
                Seus favoritos
              </h2>
              <p className="mt-1 text-[13px] text-ink-500 dark:text-ink-300">
                {favorites.length > 0
                  ? pluralize(favorites.length, 'lugar salvo', 'lugares salvos')
                  : 'Salve cidades e praias para acompanhar de perto'}
              </p>
            </div>
            <Link
              to="/favoritos"
              className="text-[13px] font-medium text-brand-600 hover:text-brand-700 dark:text-brand-300 dark:hover:text-brand-200"
            >
              Gerenciar
            </Link>
          </div>

          {favorites.length > 0 ? (
            <RevealGroup className="grid gap-4 sm:grid-cols-2">
              {favorites.slice(0, 4).map((favorite) => (
                <FavoriteCard key={favorite.id} favorite={favorite} />
              ))}
            </RevealGroup>
          ) : (
            <EmptyState
              icon={Heart}
              title="Nenhum favorito ainda"
              description="Favorite uma cidade ou praia para ver as condições aqui no painel."
              action={
                <Button as={Link} to="/cidades" size="sm">
                  Explorar cidades
                </Button>
              }
            />
          )}
        </section>

        <section>
          <div className="mb-5 flex items-end justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-ink-950 dark:text-white">Alertas</h2>
              <p className="mt-1 text-[13px] text-ink-500 dark:text-ink-300">
                {activeAlerts.length > 0
                  ? pluralize(activeAlerts.length, 'alerta ativo', 'alertas ativos')
                  : 'Crie limites para chuva, vento e ondas'}
              </p>
            </div>
            <Link
              to="/alertas"
              className="text-[13px] font-medium text-brand-600 hover:text-brand-700 dark:text-brand-300 dark:hover:text-brand-200"
            >
              Ver todos
            </Link>
          </div>

          <RevealGroup>
            <Card className="p-5 sm:p-6">
            {triggeredAlerts.length > 0 ? (
              <div className="space-y-2">
                <Badge tone="danger" dot>
                  {pluralize(triggeredAlerts.length, 'alerta disparado', 'alertas disparados')}
                </Badge>
                {triggeredAlerts.slice(0, 4).map((alert) => (
                  <Link
                    key={alert.id}
                    to="/alertas"
                    className="block rounded-2xl bg-white/60 p-4 transition-colors hover:bg-white dark:bg-white/[0.04] dark:hover:bg-white/[0.07]"
                  >
                    <div className="flex items-start gap-3">
                      <CircleAlert
                        className="mt-0.5 h-4 w-4 shrink-0 text-coral-600 dark:text-coral-300"
                        strokeWidth={1.7}
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <p className="text-[14px] font-medium text-ink-950 dark:text-white">
                          {alert.name}
                        </p>
                        <p className="mt-0.5 text-[11px] text-ink-500 dark:text-ink-300">
                          {alert.city.name}
                        </p>
                        <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
                          {alert.matches.map((match) => (
                            <AlertMatch
                              key={match.type}
                              match={match}
                              windUnit={windUnit}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            ) : activeAlerts.length > 0 ? (
              <div className="flex items-start gap-3 rounded-2xl bg-white/60 p-5 dark:bg-white/[0.04]">
                <CircleCheck
                  className="mt-0.5 h-5 w-5 shrink-0 text-brand-600 dark:text-brand-300"
                  strokeWidth={1.7}
                  aria-hidden="true"
                />
                <div>
                  <p className="text-[14px] font-medium text-ink-950 dark:text-white">
                    Tudo tranquilo por enquanto
                  </p>
                  <p className="mt-1 text-[12px] leading-5 text-ink-500 dark:text-ink-300">
                    {pluralize(activeAlerts.length, 'alerta está', 'alertas estão')}{' '}
                    monitorando chuva, vento e ondas.
                  </p>
                </div>
              </div>
            ) : (
              <div className="py-4 text-center">
                <BellRing
                  className="mx-auto h-6 w-6 text-ink-500 dark:text-ink-300"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <p className="mt-4 text-[14px] font-medium text-ink-950 dark:text-white">
                  Nenhum alerta ativo
                </p>
                <p className="mt-1 text-[12px] leading-5 text-ink-500 dark:text-ink-300">
                  Defina um limite e avisamos quando o mar ou o tempo mudarem.
                </p>
                <Button as={Link} to="/alertas" size="sm" className="mt-5">
                  Criar alerta
                </Button>
              </div>
            )}
          </Card>
          </RevealGroup>
        </section>
      </div>

      <section>
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-ink-950 dark:text-white">
              Explore o Litoral Norte
            </h2>
            <p className="mt-1 text-[13px] text-ink-500 dark:text-ink-300">
              Um panorama rápido das quatro cidades.
            </p>
          </div>
          <Link
            to="/cidades"
            className="text-[13px] font-medium text-brand-600 hover:text-brand-700 dark:text-brand-300 dark:hover:text-brand-200"
          >
            Ver todas
          </Link>
        </div>

        <RevealGroup className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {cities.map((city) => (
            <CityCard key={city.id} city={city} />
          ))}
        </RevealGroup>
      </section>

      {recentSearches.length > 0 ? (
        <RevealGroup>
          <Card className="p-6 sm:p-8">
          <div className="mb-5 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-ink-950 dark:text-white">
                Buscas recentes
              </h2>
              <p className="mt-1 text-[13px] text-ink-500 dark:text-ink-300">
                As últimas cidades que você abriu.
              </p>
            </div>
            <Link
              to="/configuracoes"
              className="text-[13px] font-medium text-brand-600 hover:text-brand-700 dark:text-brand-300 dark:hover:text-brand-200"
            >
              Gerenciar
            </Link>
          </div>

          <ul className="space-y-1">
            {recentSearches.map((entry) => (
              <li key={entry.id}>
                {entry.city ? (
                  <Link
                    to={`/cidades/${entry.city.slug}`}
                    className="flex items-center gap-3 rounded-full px-3 py-2.5 transition-colors hover:bg-white/60 dark:hover:bg-white/[0.05]"
                  >
                    <Clock
                      className="h-4 w-4 shrink-0 text-ink-500 dark:text-ink-300"
                      strokeWidth={1.7}
                      aria-hidden="true"
                    />
                    <span className="min-w-0 flex-1 truncate text-[14px] text-ink-900 dark:text-ink-100">
                      {entry.query}
                    </span>
                    <span className="text-[11px] text-ink-500 dark:text-ink-300">{entry.city.name}</span>
                  </Link>
                ) : (
                  <div className="flex items-center gap-3 px-3 py-2.5">
                    <Clock
                      className="h-4 w-4 shrink-0 text-ink-500 dark:text-ink-300"
                      strokeWidth={1.7}
                      aria-hidden="true"
                    />
                    <span className="text-[14px] text-ink-900 dark:text-ink-100">
                      {entry.query}
                    </span>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </Card>
        </RevealGroup>
      ) : null}
    </div>
  )
}
