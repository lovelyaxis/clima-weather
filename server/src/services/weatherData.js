import { prisma } from '../lib/prisma.js'
import {
  buildSeaRatings,
  describeSeaState,
  maxOf,
} from '../utils/weather.js'
import {
  getCityForecast,
  getMarineCurrent,
  getMarineForecast,
} from './openMeteo.js'
import { serializeBeach, serializeCity } from './serializers.js'

async function settle(promise) {
  try {
    return await promise
  } catch {
    return null
  }
}

function compactWeather(weather) {
  if (!weather) return null

  return {
    current: weather.current,
    today: weather.daily?.[0] ?? null,
    daily: weather.daily ?? [],
    fetchedAt: weather.fetchedAt,
  }
}

function compactMarine(marine) {
  if (!marine) return null

  return {
    current: marine.current,
    fetchedAt: marine.fetchedAt,
  }
}

function ratingsFor(marine, weather) {
  if (!marine?.current) return null

  return buildSeaRatings({
    waveHeight: marine.current.waveHeight,
    wavePeriod: marine.current.wavePeriod,
    windSpeed: weather?.current?.windSpeed,
  })
}

function cityWeatherFor(city, weatherCache) {
  if (!weatherCache.has(city.id)) {
    weatherCache.set(city.id, settle(getCityForecast(city)))
  }
  return weatherCache.get(city.id)
}

export async function getCitiesOverview({ search } = {}) {
  const cities = await prisma.city.findMany({
    where: search
      ? {
          OR: [
            { name: { contains: search } },
            { description: { contains: search } },
          ],
        }
      : {},
    include: { _count: { select: { beaches: true } } },
    orderBy: { name: 'asc' },
  })

  return Promise.all(
    cities.map(async (city) => {
      const weather = await settle(getCityForecast(city))

      return {
        ...serializeCity(city),
        conditions: compactWeather(weather),
        conditionsUnavailable: !weather,
      }
    }),
  )
}

export async function getCityDetail(slug) {
  const city = await prisma.city.findUnique({
    where: { slug },
    include: {
      beaches: { orderBy: { name: 'asc' } },
      _count: { select: { beaches: true } },
    },
  })

  if (!city) return null

  const weather = await settle(getCityForecast(city))
  const beaches = await Promise.all(
    city.beaches.map(async (beach) => {
      const marine = await settle(getMarineCurrent(beach))

      return {
        ...serializeBeach(beach),
        city: serializeCity(city),
        weather: compactWeather(weather),
        marine: compactMarine(marine),
        seaState: marine?.current ? describeSeaState(marine.current.waveHeight) : null,
        ratings: ratingsFor(marine, weather),
        conditionsUnavailable: !marine,
      }
    }),
  )

  return {
    ...serializeCity(city),
    weather,
    conditionsUnavailable: !weather,
    beaches,
  }
}

export async function getBeachesOverview({ cityId, citySlug, search } = {}) {
  const where = {
    ...(cityId ? { cityId } : {}),
    ...(citySlug ? { city: { slug: citySlug } } : {}),
    ...(search
      ? {
          OR: [
            { name: { contains: search } },
            { description: { contains: search } },
            { bestFor: { contains: search } },
          ],
        }
      : {}),
  }

  const beaches = await prisma.beach.findMany({
    where,
    include: {
      city: { include: { _count: { select: { beaches: true } } } },
    },
    orderBy: [{ city: { name: 'asc' } }, { name: 'asc' }],
  })

  const weatherCache = new Map()

  return Promise.all(
    beaches.map(async (beach) => {
      const [weather, marine] = await Promise.all([
        cityWeatherFor(beach.city, weatherCache),
        settle(getMarineCurrent(beach)),
      ])

      return {
        ...serializeBeach(beach),
        city: serializeCity(beach.city),
        weather: compactWeather(weather),
        marine: compactMarine(marine),
        seaState: marine?.current ? describeSeaState(marine.current.waveHeight) : null,
        ratings: ratingsFor(marine, weather),
        tideAvailable: false,
        conditionsUnavailable: !weather || !marine,
      }
    }),
  )
}

export async function getBeachDetail(slug) {
  const beach = await prisma.beach.findUnique({
    where: { slug },
    include: {
      city: { include: { _count: { select: { beaches: true } } } },
    },
  })

  if (!beach) return null

  const [weather, marine] = await Promise.all([
    settle(getCityForecast(beach.city)),
    settle(getMarineForecast(beach)),
  ])

  return {
    ...serializeBeach(beach),
    city: serializeCity(beach.city),
    weather,
    marine,
    seaState: marine?.current ? describeSeaState(marine.current.waveHeight) : null,
    ratings: ratingsFor(marine, weather),
    tideAvailable: false,
    conditionsUnavailable: !weather || !marine,
  }
}

async function favoriteSummary(favorite, weatherCache) {
  if (favorite.city) {
    const [weather, marine] = await Promise.all([
      cityWeatherFor(favorite.city, weatherCache),
      settle(getMarineCurrent(favorite.city)),
    ])

    return {
      id: favorite.id,
      type: 'city',
      createdAt: favorite.createdAt,
      city: serializeCity(favorite.city),
      beach: null,
      weather: compactWeather(weather),
      marine: compactMarine(marine),
      ratings: ratingsFor(marine, weather),
      conditionsUnavailable: !weather,
    }
  }

  const beach = favorite.beach
  const [weather, marine] = await Promise.all([
    cityWeatherFor(beach.city, weatherCache),
    settle(getMarineCurrent(beach)),
  ])

  return {
    id: favorite.id,
    type: 'beach',
    createdAt: favorite.createdAt,
    city: serializeCity(beach.city),
    beach: serializeBeach(beach),
    weather: compactWeather(weather),
    marine: compactMarine(marine),
    ratings: ratingsFor(marine, weather),
    conditionsUnavailable: !weather || !marine,
  }
}

export async function getFavoriteSummaries(userId) {
  const favorites = await prisma.favorite.findMany({
    where: { userId },
    include: {
      city: { include: { _count: { select: { beaches: true } } } },
      beach: {
        include: {
          city: { include: { _count: { select: { beaches: true } } } },
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  })

  const weatherCache = new Map()
  return Promise.all(favorites.map((favorite) => favoriteSummary(favorite, weatherCache)))
}

export async function getFavoriteIds(userId) {
  const favorites = await prisma.favorite.findMany({
    where: { userId },
    select: { id: true, cityId: true, beachId: true },
  })

  return {
    cities: favorites
      .filter((favorite) => favorite.cityId)
      .map((favorite) => ({ favoriteId: favorite.id, cityId: favorite.cityId })),
    beaches: favorites
      .filter((favorite) => favorite.beachId)
      .map((favorite) => ({ favoriteId: favorite.id, beachId: favorite.beachId })),
  }
}

function evaluateAlert(alert, weather, marine) {
  const rainProbability = weather
    ? (maxOf(weather.hourly.slice(0, 24).map((hour) => hour.precipitationProbability)) ??
      weather.daily?.[0]?.precipitationProbabilityMax ??
      null)
    : null
  const windSpeed = weather?.current?.windSpeed ?? null
  const waveHeight = marine?.current?.waveHeight ?? null
  const matches = []

  if (
    alert.rainProbability !== null &&
    rainProbability !== null &&
    rainProbability >= alert.rainProbability
  ) {
    matches.push({
      type: 'rain',
      label: 'Chuva',
      actual: rainProbability,
      threshold: alert.rainProbability,
      unit: '%',
    })
  }

  if (
    alert.windSpeed !== null &&
    windSpeed !== null &&
    windSpeed >= alert.windSpeed
  ) {
    matches.push({
      type: 'wind',
      label: 'Vento',
      actual: windSpeed,
      threshold: alert.windSpeed,
      unit: 'km/h',
    })
  }

  if (
    alert.waveHeight !== null &&
    waveHeight !== null &&
    waveHeight >= alert.waveHeight
  ) {
    matches.push({
      type: 'wave',
      label: 'Ondas',
      actual: waveHeight,
      threshold: alert.waveHeight,
      unit: 'm',
    })
  }

  return {
    id: alert.id,
    name: alert.name,
    active: alert.active,
    city: serializeCity(alert.city),
    thresholds: {
      rainProbability: alert.rainProbability,
      windSpeed: alert.windSpeed,
      waveHeight: alert.waveHeight,
    },
    current: { rainProbability, windSpeed, waveHeight },
    triggered: alert.active && matches.length > 0,
    matches,
    conditionsUnavailable: !weather || (alert.waveHeight !== null && !marine),
    createdAt: alert.createdAt,
    updatedAt: alert.updatedAt,
  }
}

export async function getAlertSummaries(userId) {
  const alerts = await prisma.alert.findMany({
    where: { userId },
    include: { city: true },
    orderBy: [{ active: 'desc' }, { createdAt: 'desc' }],
  })

  const conditionsByCity = new Map()

  for (const alert of alerts) {
    if (!conditionsByCity.has(alert.cityId)) {
      conditionsByCity.set(alert.cityId, {
        weather: settle(getCityForecast(alert.city)),
        marine: settle(getMarineCurrent(alert.city)),
      })
    }
  }

  return Promise.all(
    alerts.map(async (alert) => {
      const pending = conditionsByCity.get(alert.cityId)
      const [weather, marine] = await Promise.all([pending.weather, pending.marine])
      return evaluateAlert(alert, weather, marine)
    }),
  )
}

export async function getHistory(userId, limit = 20) {
  const entries = await prisma.searchHistory.findMany({
    where: { userId },
    include: { city: true },
    orderBy: { createdAt: 'desc' },
    take: limit,
  })

  return entries.map((entry) => ({
    id: entry.id,
    query: entry.query,
    city: serializeCity(entry.city),
    createdAt: entry.createdAt,
  }))
}

export async function getDashboard(userId) {
  const [favorites, alerts, recentSearches, cities, totalBeaches] =
    await Promise.all([
      getFavoriteSummaries(userId),
      getAlertSummaries(userId),
      getHistory(userId, 6),
      getCitiesOverview(),
      prisma.beach.count(),
    ])

  return {
    summary: {
      favoriteCities: favorites.filter((favorite) => favorite.type === 'city').length,
      favoriteBeaches: favorites.filter((favorite) => favorite.type === 'beach').length,
      activeAlerts: alerts.filter((alert) => alert.active).length,
      triggeredAlerts: alerts.filter((alert) => alert.triggered).length,
      cities: cities.length,
      beaches: totalBeaches,
    },
    favorites,
    alerts,
    recentSearches,
    cities,
  }
}
