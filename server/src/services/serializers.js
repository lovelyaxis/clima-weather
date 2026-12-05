export function serializeCity(city) {
  if (!city) return null

  return {
    id: city.id,
    name: city.name,
    slug: city.slug,
    state: city.state,
    region: city.region,
    latitude: city.latitude,
    longitude: city.longitude,
    description: city.description ?? null,
    accent: city.accent,
    ...(city._count ? { beachCount: city._count.beaches } : {}),
  }
}

export function serializeBeach(beach) {
  if (!beach) return null

  return {
    id: beach.id,
    name: beach.name,
    slug: beach.slug,
    latitude: beach.latitude,
    longitude: beach.longitude,
    orientation: beach.orientation ?? null,
    bestFor: beach.bestFor ?? null,
    description: beach.description ?? null,
    cityId: beach.cityId,
  }
}
