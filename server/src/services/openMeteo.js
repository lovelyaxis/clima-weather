import { ApiError } from '../utils/ApiError.js'
import {
  describeWeatherCode,
  describeWindDirection,
  round,
} from '../utils/weather.js'

const CACHE_TTL_MS = 10 * 60 * 1000
const MAX_CACHE_ENTRIES = 320
const cache = new Map()
const inFlight = new Map()

function pruneCache() {
  if (cache.size <= MAX_CACHE_ENTRIES) return
  const now = Date.now()
  for (const [key, entry] of cache) {
    if (entry.expiresAt <= now) cache.delete(key)
  }
  while (cache.size > MAX_CACHE_ENTRIES) {
    const oldestKey = cache.keys().next().value
    cache.delete(oldestKey)
  }
}

async function cached(key, loader) {
  const entry = cache.get(key)
  if (entry && entry.expiresAt > Date.now()) {
    return entry.value
  }

  if (inFlight.has(key)) {
    return inFlight.get(key)
  }

  const promise = loader()
    .then((value) => {
      cache.set(key, { value, expiresAt: Date.now() + CACHE_TTL_MS })
      pruneCache()
      return value
    })
    .finally(() => {
      inFlight.delete(key)
    })

  inFlight.set(key, promise)
  return promise
}

async function fetchJson(url) {
  let response

  try {
    response = await fetch(url, {
      headers: {
        Accept: 'application/json',
        'User-Agent': 'LitoralNorteWeather/1.0',
      },
      signal: AbortSignal.timeout(15_000),
    })
  } catch {
    throw new ApiError(
      502,
      'Não foi possível consultar a Open-Meteo agora. Tente novamente em instantes.',
    )
  }

  if (!response.ok) {
    throw new ApiError(
      502,
      `A Open-Meteo respondeu com status ${response.status}. Tente novamente em instantes.`,
    )
  }

  const payload = await response.json().catch(() => null)

  if (!payload || payload.error) {
    throw new ApiError(
      502,
      'A Open-Meteo não retornou dados válidos para este ponto. Tente novamente em instantes.',
    )
  }

  return payload
}

function buildWeatherUrl(latitude, longitude) {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current:
      'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,pressure_msl,wind_speed_10m,wind_direction_10m,wind_gusts_10m',
    hourly:
      'temperature_2m,relative_humidity_2m,apparent_temperature,precipitation_probability,precipitation,weather_code,wind_speed_10m,wind_direction_10m,wind_gusts_10m,uv_index,is_day',
    daily:
      'weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,wind_gusts_10m_max',
    timezone: 'America/Sao_Paulo',
    forecast_days: '7',
  })

  return `https://api.open-meteo.com/v1/forecast?${params.toString()}`
}

function buildMarineUrl(latitude, longitude, { full = false } = {}) {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: 'wave_height,wave_direction,wave_period,sea_surface_temperature',
    timezone: 'America/Sao_Paulo',
  })

  if (full) {
    params.set(
      'hourly',
      'wave_height,wave_direction,wave_period,swell_wave_height,sea_surface_temperature',
    )
    params.set('daily', 'wave_height_max,wave_direction_dominant,wave_period_max')
    params.set('forecast_days', '7')
  }

  return `https://marine-api.open-meteo.com/v1/marine?${params.toString()}`
}

function normalizeWeatherCurrent(raw) {
  const current = raw.current ?? {}

  return {
    time: current.time ?? null,
    temperature: round(current.temperature_2m),
    apparentTemperature: round(current.apparent_temperature),
    humidity: round(current.relative_humidity_2m, 0),
    precipitation: round(current.precipitation),
    weatherCode: current.weather_code ?? null,
    condition: describeWeatherCode(current.weather_code),
    isDay: Boolean(current.is_day),
    cloudCover: round(current.cloud_cover, 0),
    pressure: round(current.pressure_msl),
    windSpeed: round(current.wind_speed_10m),
    windGust: round(current.wind_gusts_10m),
    windDirection: describeWindDirection(current.wind_direction_10m),
  }
}

function normalizeWeatherHourly(raw) {
  const hourly = raw.hourly ?? {}
  if (!Array.isArray(hourly.time)) return []

  return hourly.time.map((time, index) => ({
    time,
    temperature: round(hourly.temperature_2m?.[index]),
    apparentTemperature: round(hourly.apparent_temperature?.[index]),
    humidity: round(hourly.relative_humidity_2m?.[index], 0),
    precipitationProbability: round(hourly.precipitation_probability?.[index], 0),
    precipitation: round(hourly.precipitation?.[index]),
    weatherCode: hourly.weather_code?.[index] ?? null,
    condition: describeWeatherCode(hourly.weather_code?.[index]),
    windSpeed: round(hourly.wind_speed_10m?.[index]),
    windGust: round(hourly.wind_gusts_10m?.[index]),
    windDirection: describeWindDirection(hourly.wind_direction_10m?.[index]),
    uvIndex: round(hourly.uv_index?.[index]),
    isDay: Boolean(hourly.is_day?.[index]),
  }))
}

function normalizeWeatherDaily(raw) {
  const daily = raw.daily ?? {}
  if (!Array.isArray(daily.time)) return []

  return daily.time.map((date, index) => ({
    date,
    weatherCode: daily.weather_code?.[index] ?? null,
    condition: describeWeatherCode(daily.weather_code?.[index]),
    temperatureMax: round(daily.temperature_2m_max?.[index]),
    temperatureMin: round(daily.temperature_2m_min?.[index]),
    sunrise: daily.sunrise?.[index] ?? null,
    sunset: daily.sunset?.[index] ?? null,
    uvIndexMax: round(daily.uv_index_max?.[index]),
    precipitationSum: round(daily.precipitation_sum?.[index]),
    precipitationProbabilityMax: round(daily.precipitation_probability_max?.[index], 0),
    windSpeedMax: round(daily.wind_speed_10m_max?.[index]),
    windGustMax: round(daily.wind_gusts_10m_max?.[index]),
  }))
}

function sliceNextHours(hourly, currentTime) {
  if (!currentTime) return hourly.slice(0, 48)
  const currentHour = `${currentTime.slice(0, 13)}:00`
  const startIndex = hourly.findIndex((entry) => entry.time >= currentHour)
  if (startIndex === -1) return hourly.slice(0, 48)
  return hourly.slice(startIndex, startIndex + 48)
}

function normalizeMarineCurrent(raw) {
  const current = raw.current ?? {}

  return {
    time: current.time ?? null,
    waveHeight: round(current.wave_height),
    waveDirection: describeWindDirection(current.wave_direction),
    wavePeriod: round(current.wave_period),
    seaSurfaceTemperature: round(current.sea_surface_temperature),
  }
}

function normalizeMarineHourly(raw) {
  const hourly = raw.hourly ?? {}
  if (!Array.isArray(hourly.time)) return []

  return hourly.time.map((time, index) => ({
    time,
    waveHeight: round(hourly.wave_height?.[index]),
    waveDirection: describeWindDirection(hourly.wave_direction?.[index]),
    wavePeriod: round(hourly.wave_period?.[index]),
    swellWaveHeight: round(hourly.swell_wave_height?.[index]),
    seaSurfaceTemperature: round(hourly.sea_surface_temperature?.[index]),
  }))
}

function normalizeMarineDaily(raw) {
  const daily = raw.daily ?? {}
  if (!Array.isArray(daily.time)) return []

  return daily.time.map((date, index) => ({
    date,
    waveHeightMax: round(daily.wave_height_max?.[index]),
    waveDirectionDominant: describeWindDirection(daily.wave_direction_dominant?.[index]),
    wavePeriodMax: round(daily.wave_period_max?.[index]),
  }))
}

function pointKey(prefix, latitude, longitude) {
  return `${prefix}:${Number(latitude).toFixed(4)}:${Number(longitude).toFixed(4)}`
}

export function getCityForecast(city) {
  return cached(pointKey('forecast', city.latitude, city.longitude), async () => {
    const raw = await fetchJson(buildWeatherUrl(city.latitude, city.longitude))

    return {
      latitude: raw.latitude ?? city.latitude,
      longitude: raw.longitude ?? city.longitude,
      timezone: raw.timezone ?? 'America/Sao_Paulo',
      timezoneAbbreviation: raw.timezone_abbreviation ?? 'GMT-3',
      current: normalizeWeatherCurrent(raw),
      hourly: sliceNextHours(normalizeWeatherHourly(raw), raw.current?.time),
      daily: normalizeWeatherDaily(raw),
      units: {
        temperature: raw.hourly_units?.temperature_2m ?? '°C',
        windSpeed: raw.hourly_units?.wind_speed_10m ?? 'km/h',
        precipitation: raw.hourly_units?.precipitation ?? 'mm',
        waveHeight: 'm',
      },
      source: 'Open-Meteo',
      fetchedAt: new Date().toISOString(),
      cacheTtlSeconds: CACHE_TTL_MS / 1000,
    }
  })
}

export function getMarineCurrent(point) {
  return cached(pointKey('marine-current', point.latitude, point.longitude), async () => {
    const raw = await fetchJson(
      buildMarineUrl(point.latitude, point.longitude, { full: false }),
    )

    return {
      latitude: raw.latitude ?? point.latitude,
      longitude: raw.longitude ?? point.longitude,
      timezone: raw.timezone ?? 'America/Sao_Paulo',
      current: normalizeMarineCurrent(raw),
      source: 'Open-Meteo Marine',
      fetchedAt: new Date().toISOString(),
      cacheTtlSeconds: CACHE_TTL_MS / 1000,
    }
  })
}

export function getMarineForecast(point) {
  return cached(pointKey('marine-forecast', point.latitude, point.longitude), async () => {
    const raw = await fetchJson(
      buildMarineUrl(point.latitude, point.longitude, { full: true }),
    )
    const current = normalizeMarineCurrent(raw)

    return {
      latitude: raw.latitude ?? point.latitude,
      longitude: raw.longitude ?? point.longitude,
      timezone: raw.timezone ?? 'America/Sao_Paulo',
      current,
      hourly: sliceNextHours(normalizeMarineHourly(raw), current.time),
      daily: normalizeMarineDaily(raw),
      source: 'Open-Meteo Marine',
      fetchedAt: new Date().toISOString(),
      cacheTtlSeconds: CACHE_TTL_MS / 1000,
      tideAvailable: false,
    }
  })
}
