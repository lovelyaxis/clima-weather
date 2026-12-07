import { Search, Waves, X } from 'lucide-react'
import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import BeachCard from '../components/BeachCard.jsx'
import Button from '../components/Button.jsx'
import Card from '../components/Card.jsx'
import EmptyState from '../components/EmptyState.jsx'
import ErrorState from '../components/ErrorState.jsx'
import Input from '../components/Input.jsx'
import PageHeader from '../components/PageHeader.jsx'
import RevealGroup from '../components/RevealGroup.jsx'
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
    <div className="page-stack">
      <PageHeader
        eyebrow="Condições do mar"
        title="Praias"
        description="Ondas, vento e temperatura da água com uma leitura rápida para banho, surf e passeio de barco."
        actions={
          <Button as={Link} to="/cidades" variant="secondary">
            Ver cidades
          </Button>
        }
      />

      <div className="page-section">
        <div className="flex flex-col gap-4">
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
              className={`rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-colors ${
                !cityFilter
                  ? 'bg-brand-600 text-white'
                  : 'bg-white text-ink-600 hover:bg-ink-100 dark:bg-white/[0.06] dark:text-ink-300 dark:hover:bg-white/10'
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
                className={`rounded-full px-3.5 py-1.5 text-[12px] font-medium transition-colors ${
                  cityFilter === city.slug
                    ? 'bg-brand-600 text-white'
                    : 'bg-white text-ink-600 hover:bg-ink-100 dark:bg-white/[0.06] dark:text-ink-300 dark:hover:bg-white/10'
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
            <p className="text-[13px] text-ink-500 dark:text-ink-300">
              {pluralize(filtered.length, 'praia encontrada', 'praias encontradas')}
              {cityFilter ? ` em ${cities.find((city) => city.slug === cityFilter)?.name ?? ''}` : ''}
            </p>

            <RevealGroup className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {filtered.map((beach) => (
                <BeachCard key={beach.id} beach={beach} />
              ))}
            </RevealGroup>
          </>
        )}
      </div>

      <Card className="p-6 sm:p-8">
        <h2 className="text-[15px] font-medium text-ink-950 dark:text-white">
          Sobre as condições e a maré
        </h2>
        <p className="mt-2 max-w-3xl text-[13px] leading-6 text-ink-500 dark:text-ink-300">
          Ondas, período e temperatura da água vêm da Open-Meteo Marine. A tábua de
          marés não está disponível nessa fonte, então não exibimos horários de maré.
          As classificações de banho, surf e barco são uma leitura orientativa.
        </p>
      </Card>
    </div>
  )
}
