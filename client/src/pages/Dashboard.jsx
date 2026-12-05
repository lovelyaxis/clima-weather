import {
  ArrowUpRight,
  BellRing,
  CircleAlert,
  CircleCheck,
  Clock,
  CloudSun,
  Compass,
  Droplets,
  Heart,
  MapPin,
  Plus,
  Sun,
  Sunrise,
  Sunset,
  Waves,
  Wind,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { Badge } from '../components/Badge.jsx'
import Button from '../components/Button.jsx'
import Card from '../components/Card.jsx'
import CityCard from '../components/CityCard.jsx'
import EmptyState from '../components/EmptyState.jsx'
import ErrorState from '../components/ErrorState.jsx'
import FavoriteButton from '../components/FavoriteButton.jsx'
import FavoriteCard from '../components/FavoriteCard.jsx'
import { WeatherForecastStrip } from '../components/ForecastStrip.jsx'
import PageHeader from '../components/PageHeader.jsx'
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
    <span className="rounded-full bg-white/80 px-2 py-0.5 text-[10px] font-bold text-coral-700 ring-1 ring-coral-200/70 dark:bg-coral-400/10 dark:text-coral-300 dark:ring-coral-400/20">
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
          <Button as={Link} to="/praias" variant="secondary" icon={Waves}>
            Ver praias
          </Button>
          <Button as={Link} to="/cidades" icon={Compass}>
            Explorar cidades
          </Button>
        </>
      }
    />
  )

  if (loading) {
    return (
      <div className="space-y-7">
        {header}
        <Skeleton className="h-72 w-full rounded-3xl" />
        <StatsSkeleton />
        <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
          <div className="grid gap-4 sm:grid-cols-2">
            <Skeleton className="h-56 w-full rounded-2xl" />
            <Skeleton className="h-56 w-full rounded-2xl" />
          </div>
          <Skeleton className="h-64 w-full rounded-2xl" />
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="space-y-7">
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

  return (
    <div className="space-y-7">
      {header}

      {heroCity ? (
        <section className="relative overflow-hidden rounded-3xl bg-ink-950 p-6 text-white shadow-lift sm:p-8">
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background: `radial-gradient(circle at 12% 0%, ${heroCity.accent}40, transparent 52%), radial-gradient(circle at 92% 100%, rgba(244,85,46,0.14), transparent 48%)`,
            }}
            aria-hidden="true"
          />

          <div className="relative z-10 grid gap-8 lg:grid-cols-[1.12fr_0.88fr] lg:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-brand-300">
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                {heroCity.region}
                <span className="text-slate-600" aria-hidden="true">
                  ·
                </span>
                agora
              </div>

              <div className="mt-4 flex items-center gap-5">
                <WeatherIcon
                  condition={heroCity.current.condition}
                  isDay={heroCity.current.isDay}
                  size="xl"
                />
                <div>
                  <p className="text-6xl font-extrabold tracking-tighter sm:text-7xl">
                    {formatTemperature(heroCity.current.temperature, temperatureUnit)}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-slate-200">
                    {heroCity.current.condition.label}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">
                    Sensação de{' '}
                    {formatTemperature(heroCity.current.apparentTemperature, temperatureUnit)}
                    {heroCity.today
                      ? ` · ${formatTemperature(heroCity.today.temperatureMin, temperatureUnit)} a ${formatTemperature(heroCity.today.temperatureMax, temperatureUnit)}`
                      : ''}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-2">
                <Button
                  as={Link}
                  to={`/cidades/${heroCity.slug}`}
                  variant="secondary"
                  size="sm"
                  icon={CloudSun}
                >
                  Previsão completa
                </Button>
                <FavoriteButton type="city" id={heroCity.id} size="sm" />
                <span className="text-[11px] text-slate-500">
                  Atualizado às {formatUpdatedAt(heroCity.fetchedAt)}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {[
                {
                  icon: Wind,
                  label: 'Vento',
                  value: formatWind(heroCity.current.windSpeed, windUnit),
                },
                {
                  icon: Droplets,
                  label: 'Chuva hoje',
                  value: formatRain(heroCity.today?.precipitationProbabilityMax),
                },
                {
                  icon: Sunrise,
                  label: 'Nascer do sol',
                  value: formatHour(heroCity.today?.sunrise),
                },
                {
                  icon: Sunset,
                  label: 'Pôr do sol',
                  value: formatHour(heroCity.today?.sunset),
                },
                {
                  icon: Sun,
                  label: 'UV máximo',
                  value: heroCity.today?.uvIndexMax ?? '—',
                },
                {
                  icon: Compass,
                  label: 'Direção do vento',
                  value: heroCity.current.windDirection?.label ?? '—',
                },
              ].map(({ icon: Icon, label, value }) => (
                <div
                  key={label}
                  className="rounded-2xl border border-white/10 bg-white/[0.055] px-3.5 py-3 backdrop-blur-sm"
                >
                  <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    <Icon className="h-3.5 w-3.5 text-brand-300" aria-hidden="true" />
                    {label}
                  </div>
                  <p className="mt-1.5 text-sm font-bold text-white">{value}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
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

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Cidades favoritas"
          value={formatNumber(summary.favoriteCities)}
          caption={`${summary.cities} cidades no Litoral Norte`}
          icon={Heart}
          tone="coral"
        />
        <StatCard
          label="Praias favoritas"
          value={formatNumber(summary.favoriteBeaches)}
          caption={`${summary.beaches} praias monitoradas`}
          icon={Waves}
          tone="sky"
        />
        <StatCard
          label="Alertas ativos"
          value={formatNumber(summary.activeAlerts)}
          caption="Verificações em andamento"
          icon={BellRing}
          tone="brand"
        />
        <StatCard
          label="Alertas disparados"
          value={formatNumber(summary.triggeredAlerts)}
          caption={
            summary.triggeredAlerts > 0
              ? 'Veja o que merece atenção'
              : 'Tudo dentro dos limites'
          }
          icon={CircleAlert}
          tone={summary.triggeredAlerts > 0 ? 'coral' : 'emerald'}
        />
      </div>

      {heroCity && heroCity.daily.length > 0 ? (
        <Card className="p-5 sm:p-6">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-ink-950 dark:text-white">
                Próximos 7 dias em {heroCity.name}
              </h2>
              <p className="mt-0.5 text-[11px] text-slate-400">
                Tendência de temperatura, condição e chance de chuva
              </p>
            </div>
            <Link
              to={`/cidades/${heroCity.slug}`}
              className="text-xs font-bold text-brand-700 underline-offset-4 hover:underline dark:text-brand-300"
            >
              Ver cidade
            </Link>
          </div>
          <WeatherForecastStrip days={heroCity.daily} />
        </Card>
      ) : null}

      <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
        <section>
          <div className="mb-3 flex items-end justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-ink-950 dark:text-white">
                Seus favoritos
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {favorites.length > 0
                  ? pluralize(favorites.length, 'lugar salvo', 'lugares salvos')
                  : 'Salve cidades e praias para acompanhar de perto'}
              </p>
            </div>
            <Link
              to="/favoritos"
              className="text-xs font-bold text-brand-700 underline-offset-4 hover:underline dark:text-brand-300"
            >
              Gerenciar
            </Link>
          </div>

          {favorites.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2">
              {favorites.slice(0, 4).map((favorite) => (
                <FavoriteCard key={favorite.id} favorite={favorite} />
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Heart}
              title="Nenhum favorito ainda"
              description="Favorite uma cidade ou praia para ver as condições aqui no painel."
              action={
                <Button as={Link} to="/cidades" size="sm" icon={Plus}>
                  Explorar cidades
                </Button>
              }
            />
          )}
        </section>

        <section>
          <div className="mb-3 flex items-end justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-ink-950 dark:text-white">Alertas</h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {activeAlerts.length > 0
                  ? pluralize(activeAlerts.length, 'alerta ativo', 'alertas ativos')
                  : 'Crie limites para chuva, vento e ondas'}
              </p>
            </div>
            <Link
              to="/alertas"
              className="text-xs font-bold text-brand-700 underline-offset-4 hover:underline dark:text-brand-300"
            >
              Ver todos
            </Link>
          </div>

          <Card className="p-4 sm:p-5">
            {triggeredAlerts.length > 0 ? (
              <div className="space-y-2.5">
                <Badge tone="danger" dot>
                  {pluralize(triggeredAlerts.length, 'alerta disparado', 'alertas disparados')}
                </Badge>
                {triggeredAlerts.slice(0, 4).map((alert) => (
                  <Link
                    key={alert.id}
                    to="/alertas"
                    className="block rounded-xl border border-coral-200/70 bg-coral-50/70 p-3 transition hover:bg-coral-50 dark:border-coral-400/20 dark:bg-coral-400/10 dark:hover:bg-coral-400/15"
                  >
                    <div className="flex items-start gap-2.5">
                      <CircleAlert
                        className="mt-0.5 h-4 w-4 shrink-0 text-coral-600 dark:text-coral-300"
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-ink-950 dark:text-white">
                          {alert.name}
                        </p>
                        <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                          {alert.city.name}
                        </p>
                        <div className="mt-2 flex flex-wrap gap-1">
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
              <div className="flex items-start gap-3 rounded-xl bg-emerald-50 p-4 dark:bg-emerald-400/10">
                <CircleCheck
                  className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-300"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-sm font-bold text-ink-950 dark:text-white">
                    Tudo tranquilo por enquanto
                  </p>
                  <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                    {pluralize(activeAlerts.length, 'alerta está', 'alertas estão')}{' '}
                    monitorando chuva, vento e ondas.
                  </p>
                </div>
              </div>
            ) : (
              <div className="text-center">
                <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-brand-50 text-brand-600 dark:bg-brand-400/10 dark:text-brand-300">
                  <BellRing className="h-5 w-5" aria-hidden="true" />
                </span>
                <p className="mt-3 text-sm font-bold text-ink-950 dark:text-white">
                  Nenhum alerta ativo
                </p>
                <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                  Defina um limite e avisamos quando o mar ou o tempo mudarem.
                </p>
                <Button as={Link} to="/alertas" size="sm" icon={Plus} className="mt-4">
                  Criar alerta
                </Button>
              </div>
            )}
          </Card>
        </section>
      </div>

      <section>
        <div className="mb-3 flex items-end justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-ink-950 dark:text-white">
              Explore o Litoral Norte
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Um panorama rápido das quatro cidades
            </p>
          </div>
          <Link
            to="/cidades"
            className="text-xs font-bold text-brand-700 underline-offset-4 hover:underline dark:text-brand-300"
          >
            Ver todas
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {cities.map((city) => (
            <CityCard key={city.id} city={city} />
          ))}
        </div>
      </section>

      {recentSearches.length > 0 ? (
        <Card className="p-5">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-ink-950 dark:text-white">
                Buscas recentes
              </h2>
              <p className="mt-0.5 text-[11px] text-slate-400">
                As últimas cidades que você abriu
              </p>
            </div>
            <Link
              to="/configuracoes"
              className="text-xs font-bold text-brand-700 underline-offset-4 hover:underline dark:text-brand-300"
            >
              Gerenciar
            </Link>
          </div>

          <ul className="divide-y divide-slate-100 dark:divide-white/5">
            {recentSearches.map((entry) => (
              <li key={entry.id}>
                {entry.city ? (
                  <Link
                    to={`/cidades/${entry.city.slug}`}
                    className="flex items-center gap-3 rounded-xl px-1 py-2.5 transition hover:bg-slate-50 dark:hover:bg-white/[0.03]"
                  >
                    <Clock className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                    <span className="min-w-0 flex-1 truncate text-sm font-semibold text-ink-900 dark:text-slate-100">
                      {entry.query}
                    </span>
                    <span className="text-[11px] text-slate-400">{entry.city.name}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-slate-300" aria-hidden="true" />
                  </Link>
                ) : (
                  <div className="flex items-center gap-3 px-1 py-2.5">
                    <Clock className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                    <span className="text-sm font-semibold text-ink-900 dark:text-slate-100">
                      {entry.query}
                    </span>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </Card>
      ) : null}
    </div>
  )
}
