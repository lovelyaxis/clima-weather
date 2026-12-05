import { useCallback, useEffect, useMemo, useState } from 'react'
import { api } from '../services/api.js'
import { FavoritesContext } from './favorites-context.js'

const INITIAL_STATE = {
  cities: [],
  beaches: [],
  loading: true,
  error: null,
}

export function FavoritesProvider({ children }) {
  const [state, setState] = useState(INITIAL_STATE)

  const load = useCallback(async () => {
    setState((current) => ({ ...current, loading: true, error: null }))

    try {
      const payload = await api.get('/favorites/ids')
      setState({
        cities: payload.data?.cities ?? [],
        beaches: payload.data?.beaches ?? [],
        loading: false,
        error: null,
      })
    } catch (error) {
      setState((current) => ({ ...current, loading: false, error }))
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const isCityFavorite = useCallback(
    (cityId) => state.cities.some((entry) => entry.cityId === cityId),
    [state.cities],
  )

  const isBeachFavorite = useCallback(
    (beachId) => state.beaches.some((entry) => entry.beachId === beachId),
    [state.beaches],
  )

  const toggleCity = useCallback(
    async (cityId) => {
      const existing = state.cities.find((entry) => entry.cityId === cityId)

      if (existing) {
        await api.delete(`/favorites/${existing.favoriteId}`)
      } else {
        await api.post('/favorites', { cityId })
      }

      await load()
    },
    [state.cities, load],
  )

  const toggleBeach = useCallback(
    async (beachId) => {
      const existing = state.beaches.find((entry) => entry.beachId === beachId)

      if (existing) {
        await api.delete(`/favorites/${existing.favoriteId}`)
      } else {
        await api.post('/favorites', { beachId })
      }

      await load()
    },
    [state.beaches, load],
  )

  const value = useMemo(
    () => ({
      ...state,
      reload: load,
      isCityFavorite,
      isBeachFavorite,
      toggleCity,
      toggleBeach,
    }),
    [state, load, isCityFavorite, isBeachFavorite, toggleCity, toggleBeach],
  )

  return (
    <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>
  )
}
