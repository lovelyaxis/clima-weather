import { getBeachesOverview, getBeachDetail } from '../services/weatherData.js'
import { ApiError } from '../utils/ApiError.js'

export async function listBeaches(req, res) {
  const data = await getBeachesOverview(req.validatedQuery ?? {})

  res.json({ data, meta: { total: data.length } })
}

export async function getBeach(req, res) {
  const data = await getBeachDetail(req.validatedParams.slug)

  if (!data) {
    throw new ApiError(404, 'Praia não encontrada.')
  }

  res.json({ data })
}
