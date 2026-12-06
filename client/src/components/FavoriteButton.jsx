import { Heart } from 'lucide-react'
import { useState } from 'react'
import { useFavorites } from '../hooks/useFavorites.js'
import { useToast } from '../hooks/useToast.js'

const SIZES = {
  sm: 'h-8 w-8',
  md: 'h-9 w-9',
  lg: 'h-11 w-11',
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
      aria-busy={disabled || undefined}
      aria-label={label}
      title={label}
      className={`grid shrink-0 place-items-center rounded-full transition-colors duration-200 ${
        active
          ? 'bg-brand-50 text-brand-600 hover:bg-brand-100 dark:bg-brand-400/15 dark:text-brand-200 dark:hover:bg-brand-400/25'
          : 'text-ink-500 hover:bg-ink-100 hover:text-brand-600 dark:hover:bg-white/10 dark:hover:text-brand-200'
      } ${SIZES[size]} ${disabled ? 'opacity-50' : ''} ${className}`}
    >
      <Heart
        className={`${ICON_SIZES[size]} ${active ? 'fill-current' : ''}`}
        strokeWidth={1.8}
        aria-hidden="true"
      />
    </button>
  )
}
