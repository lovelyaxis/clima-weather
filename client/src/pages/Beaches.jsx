import { MapPin, Search, Waves, X } from 'lucide-react'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import BeachCard from '../components/BeachCard.jsx'
import Button from '../components/Button.jsx'
import Card from '../components/Card.jsx'
import EmptyState from '../components/EmptyState.jsx'
import ErrorState from '../components/ErrorState.jsx'
import Input from '../components/Input.jsx'
import PageHeader from '../components/PageHeader.jsx'
import { CardsSkeleton } from '../components/Skeleton.jsx'
import { useApiQuery } from '../hooks/useApiQuery.js'
import { pluralize } from '../lib/format.js'

export default function Beaches() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [search, setSearch] = useState('')
  const { data: beaches, loading, error, reload } = useApiQuery('/beaches')

  const cityFilter = searchParams.get('cidade') ?? ''
  const term = search.trim().toLowerCase()
  const cities = Array.from(
    new Map((beaches ?? []).map((beach) => [beach.city.slug, beach.city])).values(),
  ).sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))

  const filtered = (beaches ?? []).filter((beach) => {
    const matchesCity = !cityFilter || beach.city.slug === cityFilter
    const matchesTerm =
      term.length === 0 ||
      beach.name.toLowerCase().includes(term) ||
      beach.city.name.toLowerCase().includes(term) ||
      (beach.bestFor ?? '').toLowerCase().includes(term) ||
      (beach.orientation ?? '').toLowerCase().includes(term)

    return matchesCity && matchesTerm
  })

  const hasFilters = Boolean(cityFilter) || term.length > 0

  function selectCity(slug) {
    const next = new URLSearchParams(searchParams)

    if (slug) {
      next.set('cidade', slug)
    } else {
      next.delete('cidade')
    }

    setSearchParams(next, { replace: true })
  }

  function clearFilters() {
    setSearch('')
    selectCity('')
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Condições do mar"
        title="Praias"
        description="Ondas, vento e temperatura da água com uma leitura rápida para banho, surf e passeio de barco."
        actions={
          <Button as={Link} to="/cidades" variant="secondary" icon={MapPin}>
            Ver cidades
          </Button>
        }
      />

      <div className="flex flex-col gap-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Input
            label="Buscar praias"
            hideLabel
            type="search"
            icon={Search}
            placeholder="Buscar por praia, cidade ou perfil..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="flex-1"
          />
          {hasFilters ? (
            <Button variant="ghost" size="sm" icon={X} onClick={clearFilters}>
              Limpar filtros
            </Button>
          ) : null}
        </div>

        <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por cidade">
          <button
            type="button"
            onClick={() => selectCity('')}
            aria-pressed={!cityFilter}
            className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
              !cityFilter
                ? 'bg-brand-600 text-white shadow-sm dark:bg-brand-500 dark:text-ink-950'
                : 'border border-slate-200 bg-white text-slate-500 hover:border-brand-300 hover:text-brand-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400 dark:hover:border-brand-500/40 dark:hover:text-brand-300'
            }`}
          >
            Todas
          </button>
          {cities.map((city) => (
            <button
              key={city.id}
              type="button"
              onClick={() => selectCity(city.slug)}
              aria-pressed={cityFilter === city.slug}
              className={`rounded-full px-3 py-1.5 text-xs font-bold transition ${
                cityFilter === city.slug
                  ? 'bg-brand-600 text-white shadow-sm dark:bg-brand-500 dark:text-ink-950'
                  : 'border border-slate-200 bg-white text-slate-500 hover:border-brand-300 hover:text-brand-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400 dark:hover:border-brand-500/40 dark:hover:text-brand-300'
              }`}
            >
              {city.name}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <CardsSkeleton count={6} />
      ) : error ? (
        <ErrorState
          title="Não foi possível carregar as praias"
          message={error.message}
          onRetry={reload}
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={hasFilters ? Search : Waves}
          title="Nenhuma praia encontrada"
          description={
            hasFilters
              ? 'Tente outra busca ou remova o filtro de cidade.'
              : 'As praias ainda não foram cadastradas. Rode o seed do banco.'
          }
          action={
            hasFilters ? (
              <Button variant="secondary" size="sm" onClick={clearFilters}>
                Limpar filtros
              </Button>
            ) : null
          }
        />
      ) : (
        <>
          <p className="text-[11px] font-medium text-slate-400">
            {pluralize(filtered.length, 'praia encontrada', 'praias encontradas')}
            {cityFilter ? ` em ${cities.find((city) => city.slug === cityFilter)?.name ?? ''}` : ''}
          </p>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.map((beach) => (
              <BeachCard key={beach.id} beach={beach} />
            ))}
          </div>
        </>
      )}

      <Card className="flex items-start gap-3 p-4">
        <Waves className="mt-0.5 h-5 w-5 shrink-0 text-sky-600 dark:text-sky-300" aria-hidden="true" />
        <div>
          <p className="text-xs font-bold text-ink-950 dark:text-white">
            Sobre as condições e a maré
          </p>
          <p className="mt-1 text-[11px] leading-5 text-slate-500 dark:text-slate-400">
            Ondas, período e temperatura da água vêm da Open-Meteo Marine. A tábua de
            marés não está disponível nessa fonte, então não exibimos horários de maré.
            As classificações de banho, surf e barco são uma leitura orientativa.
          </p>
        </div>
      </Card>
    </div>
  )
}
