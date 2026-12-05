import { Compass, Heart, MapPin, Plus, Search, Waves } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import Button from '../components/Button.jsx'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import EmptyState from '../components/EmptyState.jsx'
import ErrorState from '../components/ErrorState.jsx'
import FavoriteCard from '../components/FavoriteCard.jsx'
import PageHeader from '../components/PageHeader.jsx'
import { CardsSkeleton } from '../components/Skeleton.jsx'
import { useApiQuery } from '../hooks/useApiQuery.js'
import { useFavorites } from '../hooks/useFavorites.js'
import { useToast } from '../hooks/useToast.js'
import { pluralize } from '../lib/format.js'
import { api } from '../services/api.js'

const FILTERS = [
  { value: 'all', label: 'Todos' },
  { value: 'city', label: 'Cidades' },
  { value: 'beach', label: 'Praias' },
]

export default function Favorites() {
  const { data: favorites, loading, error, reload } = useApiQuery('/favorites')
  const { reload: reloadFavoriteIds } = useFavorites()
  const toast = useToast()
  const [filter, setFilter] = useState('all')
  const [removing, setRemoving] = useState(null)
  const [removingLoading, setRemovingLoading] = useState(false)

  const all = favorites ?? []
  const counts = {
    all: all.length,
    city: all.filter((favorite) => favorite.type === 'city').length,
    beach: all.filter((favorite) => favorite.type === 'beach').length,
  }
  const filtered = all.filter(
    (favorite) => filter === 'all' || favorite.type === filter,
  )

  async function handleRemove() {
    if (!removing) return
    setRemovingLoading(true)

    try {
      await api.delete(`/favorites/${removing.id}`)
      setRemoving(null)
      toast.success('Removido dos seus favoritos.')
      reload()
      reloadFavoriteIds()
    } catch (error) {
      toast.error(error.message)
    } finally {
      setRemovingLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Acompanhe de perto"
        title="Favoritos"
        description="Cidades e praias que você escolheu acompanhar. Remova quando quiser ou adicione novos lugares pelas telas de exploração."
        actions={
          <>
            <Button as={Link} to="/cidades" variant="secondary" icon={MapPin}>
              Cidades
            </Button>
            <Button as={Link} to="/praias" icon={Waves}>
              Praias
            </Button>
          </>
        }
      />

      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filtrar favoritos">
        {FILTERS.map((item) => (
          <button
            key={item.value}
            type="button"
            onClick={() => setFilter(item.value)}
            aria-pressed={filter === item.value}
            className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
              filter === item.value
                ? 'bg-brand-600 text-white shadow-sm dark:bg-brand-500 dark:text-ink-950'
                : 'border border-slate-200 bg-white text-slate-500 hover:border-brand-300 hover:text-brand-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400 dark:hover:border-brand-500/40 dark:hover:text-brand-300'
            }`}
          >
            {item.label}
            <span
              className={`ml-1.5 rounded-full px-1.5 py-0.5 text-[10px] ${
                filter === item.value
                  ? 'bg-white/20 text-white dark:bg-ink-950/15 dark:text-ink-950'
                  : 'bg-slate-100 text-slate-500 dark:bg-white/10 dark:text-slate-400'
              }`}
            >
              {counts[item.value]}
            </span>
          </button>
        ))}
        <span className="ml-auto text-[11px] font-medium text-slate-400">
          {pluralize(filtered.length, 'item exibido', 'itens exibidos')}
        </span>
      </div>

      {loading ? (
        <CardsSkeleton count={4} />
      ) : error ? (
        <ErrorState
          title="Não foi possível carregar os favoritos"
          message={error.message}
          onRetry={reload}
        />
      ) : all.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="Nenhum favorito ainda"
          description="Salve cidades e praias para acompanhar o clima e o mar em um só lugar."
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Button as={Link} to="/cidades" size="sm" icon={MapPin}>
                Explorar cidades
              </Button>
              <Button
                as={Link}
                to="/praias"
                variant="secondary"
                size="sm"
                icon={Waves}
              >
                Explorar praias
              </Button>
            </div>
          }
        />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Search}
          title="Nada neste filtro"
          description="Você ainda não tem favoritos deste tipo. Explore e adicione os primeiros."
          action={
            <Button
              as={Link}
              to={filter === 'city' ? '/cidades' : '/praias'}
              size="sm"
              icon={Plus}
            >
              {filter === 'city' ? 'Adicionar cidade' : 'Adicionar praia'}
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((favorite) => (
            <FavoriteCard
              key={favorite.id}
              favorite={favorite}
              onRemove={() => setRemoving(favorite)}
              removing={removingLoading && removing?.id === favorite.id}
            />
          ))}
        </div>
      )}

      <div className="flex items-center gap-2 text-[11px] text-slate-400">
        <Compass className="h-3.5 w-3.5" aria-hidden="true" />
        Dica: use o coração nas telas de cidades e praias para adicionar novos favoritos.
      </div>

      <ConfirmDialog
        open={Boolean(removing)}
        onClose={() => setRemoving(null)}
        onConfirm={handleRemove}
        loading={removingLoading}
        title="Remover favorito"
        confirmLabel="Remover"
        description={
          removing
            ? `"${removing.type === 'city' ? removing.city?.name : removing.beach?.name}" será removido dos seus favoritos.`
            : ''
        }
      />
    </div>
  )
}
