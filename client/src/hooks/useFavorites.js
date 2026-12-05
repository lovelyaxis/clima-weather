import { useContext } from 'react'
import { FavoritesContext } from '../context/favorites-context.js'

export function useFavorites() {
  const context = useContext(FavoritesContext)

  if (!context) {
    throw new Error('useFavorites deve ser usado dentro de FavoritesProvider.')
  }

  return context
}
