import { MapPin, Search, X } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import Button from '../components/Button.jsx'
import CityCard from '../components/CityCard.jsx'
import EmptyState from '../components/EmptyState.jsx'
import ErrorState from '../components/ErrorState.jsx'
import Input from '../components/Input.jsx'
import PageHeader from '../components/PageHeader.jsx'
import RevealGroup from '../components/RevealGroup.jsx'
import { CardsSkeleton } from '../components/Skeleton.jsx'
import { useApiQuery } from '../hooks/useApiQuery.js'
import { pluralize } from '../lib/format.js'

export default function Cities() {
  const [search, setSearch] = useState('')
  const { data: cities, loading, error, reload } = useApiQuery('/cities')

  const term = search.trim().toLowerCase()
  const filtered = (cities ?? []).filter(
    (city) =>
      term.length === 0 ||
      city.name.toLowerCase().includes(term) ||
      (city.description ?? '').toLowerCase().includes(term),
  )

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="Litoral Norte de São Paulo"
        title="Cidades"
        description="Clima atual, previsão detalhada e praias de Caraguatatuba, São Sebastião, Ilhabela e Ubatuba."
        actions={
          <Button as={Link} to="/praias" variant="secondary">
            Ver praias
          </Button>
        }
      />

      <div className="page-section">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Input
            label="Buscar cidades"
            hideLabel
            type="search"
            icon={Search}
            placeholder="Buscar por nome ou descrição..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="flex-1"
          />
          {search ? (
            <Button variant="ghost" size="sm" icon={X} onClick={() => setSearch('')}>
              Limpar
            </Button>
          ) : null}
        </div>

        {loading ? (
          <CardsSkeleton count={4} />
        ) : error ? (
          <ErrorState
            title="Não foi possível carregar as cidades"
            message={error.message}
            onRetry={reload}
          />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={term ? Search : MapPin}
            title="Nenhuma cidade encontrada"
            description={
              term
                ? 'Tente outro nome ou limpe a busca para ver todas as cidades.'
                : 'As cidades ainda não foram cadastradas. Rode o seed do banco.'
            }
            action={
              term ? (
                <Button variant="secondary" size="sm" onClick={() => setSearch('')}>
                  Limpar busca
                </Button>
              ) : null
            }
          />
        ) : (
          <>
            <p className="text-[13px] text-ink-500 dark:text-ink-300">
              {pluralize(filtered.length, 'cidade encontrada', 'cidades encontradas')}
            </p>
            <RevealGroup className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {filtered.map((city) => (
                <CityCard key={city.id} city={city} />
              ))}
            </RevealGroup>
          </>
        )}
      </div>
    </div>
  )
}
