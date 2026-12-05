import { DEFAULT_PREFERENCES, TEMPERATURE_UNITS, WIND_UNITS } from './constants.js'

export function convertTemperature(value, unit = DEFAULT_PREFERENCES.temperatureUnit) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return null
  const celsius = Number(value)
  return unit === 'fahrenheit' ? (celsius * 9) / 5 + 32 : celsius
}

export function formatTemperature(
  value,
  unit = DEFAULT_PREFERENCES.temperatureUnit,
  { withUnit = true, digits = 0 } = {},
) {
  const converted = convertTemperature(value, unit)

  if (converted === null) return '—'

  const suffix = withUnit
    ? (TEMPERATURE_UNITS.find((entry) => entry.value === unit)?.short ?? '°C')
    : ''

  return `${converted.toFixed(digits).replace('.', ',')}${suffix}`
}

export function convertWind(value, unit = DEFAULT_PREFERENCES.windUnit) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return null
  const kmh = Number(value)

  if (unit === 'mph') return kmh / 1.609344
  if (unit === 'knots') return kmh / 1.852
  return kmh
}

export function windUnitLabel(unit = DEFAULT_PREFERENCES.windUnit) {
  return WIND_UNITS.find((entry) => entry.value === unit)?.short ?? 'km/h'
}

export function formatWind(
  value,
  unit = DEFAULT_PREFERENCES.windUnit,
  { withUnit = true, digits = 0 } = {},
) {
  const converted = convertWind(value, unit)

  if (converted === null) return '—'

  return `${converted.toFixed(digits).replace('.', ',')}${withUnit ? ` ${windUnitLabel(unit)}` : ''}`
}

export function formatWave(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '—'
  return `${Number(value).toFixed(1).replace('.', ',')} m`
}

export function formatRain(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '—'
  return `${Math.round(Number(value))}%`
}

export function temperatureUnitLabel(unit = DEFAULT_PREFERENCES.temperatureUnit) {
  return TEMPERATURE_UNITS.find((entry) => entry.value === unit)?.short ?? '°C'
}
