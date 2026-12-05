import { Heart } from 'lucide-react'
import { useState } from 'react'
import { useFavorites } from '../hooks/useFavorites.js'
import { useToast } from '../hooks/useToast.js'

const SIZES = {
  sm: 'h-8 w-8 rounded-lg',
  md: 'h-9 w-9 rounded-xl',
  lg: 'h-11 w-11 rounded-xl',
}

const ICON_SIZES = {
  sm: 'h-3.5 w-3.5',
  md: 'h-4 w-4',
  lg: 'h-5 w-5',
}

export default function FavoriteButton({
  type = 'city',
  id,
  size = 'md',
  className = '',
}) {
  const { isCityFavorite, isBeachFavorite, toggleCity, toggleBeach, loading } =
    useFavorites()
  const toast = useToast()
  const [busy, setBusy] = useState(false)

  const active = type === 'city' ? isCityFavorite(id) : isBeachFavorite(id)
  const label = active ? 'Remover dos favoritos' : 'Adicionar aos favoritos'
  const disabled = busy || loading

  async function handleClick(event) {
    event.preventDefault()
    event.stopPropagation()

    if (busy) return
    setBusy(true)

    try {
      if (type === 'city') {
        await toggleCity(id)
      } else {
        await toggleBeach(id)
      }

      toast.success(
        active ? 'Removido dos seus favoritos.' : 'Adicionado aos seus favoritos.',
      )
    } catch (error) {
      toast.error(error.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={disabled}
      aria-pressed={active}
      aria-busy={loading || undefined}
      aria-label={label}
      title={label}
      className={`grid shrink-0 place-items-center border shadow-sm backdrop-blur transition ${
        active
          ? 'border-coral-200 bg-coral-50 text-coral-600 hover:bg-coral-100 dark:border-coral-400/30 dark:bg-coral-400/15 dark:text-coral-300 dark:hover:bg-coral-400/25'
          : 'border-slate-200/80 bg-white/90 text-slate-400 hover:border-coral-200 hover:text-coral-500 dark:border-white/10 dark:bg-ink-950/70 dark:text-slate-500 dark:hover:border-coral-400/30 dark:hover:text-coral-300'
      } ${SIZES[size]} ${disabled ? 'animate-pulse' : ''} ${className}`}
    >
      <Heart
        className={`${ICON_SIZES[size]} ${active ? 'fill-current' : ''}`}
        aria-hidden="true"
      />
    </button>
  )
}
