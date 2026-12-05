import { DEFAULT_PREFERENCES } from '../lib/constants.js'
import { useAuth } from './useAuth.js'

export function useUnits() {
  const { user } = useAuth()

  return {
    temperatureUnit:
      user?.temperatureUnit ?? DEFAULT_PREFERENCES.temperatureUnit,
    windUnit: user?.windUnit ?? DEFAULT_PREFERENCES.windUnit,
  }
}
