export const TOKEN_STORAGE_KEY = 'litoral-norte-token'
export const THEME_STORAGE_KEY = 'litoral-norte-theme'
export const AUTH_UNAUTHORIZED_EVENT = 'litoral-norte:unauthorized'

export const DEFAULT_PREFERENCES = {
  temperatureUnit: 'celsius',
  windUnit: 'kmh',
}

export const TEMPERATURE_UNITS = [
  { value: 'celsius', label: 'Celsius', short: '°C' },
  { value: 'fahrenheit', label: 'Fahrenheit', short: '°F' },
]

export const WIND_UNITS = [
  { value: 'kmh', label: 'Quilômetros por hora', short: 'km/h' },
  { value: 'mph', label: 'Milhas por hora', short: 'mph' },
  { value: 'knots', label: 'Nós', short: 'kt' },
]

export const RATING_LABELS = {
  swim: 'Banho',
  surf: 'Surf',
  boat: 'Barco',
}

export const RATING_TONES = {
  good: 'success',
  moderate: 'warning',
  poor: 'danger',
  unknown: 'neutral',
}

export const SEA_STATE_TONES = {
  calm: 'success',
  light: 'info',
  moderate: 'warning',
  rough: 'danger',
  'very-rough': 'danger',
  unknown: 'neutral',
}
