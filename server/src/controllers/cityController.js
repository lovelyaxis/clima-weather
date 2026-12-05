import { getCitiesOverview, getCityDetail } from '../services/weatherData.js'
import { ApiError } from '../utils/ApiError.js'

export async function listCities(req, res) {
  const data = await getCitiesOverview({ search: req.validatedQuery?.search })

  res.json({ data, meta: { total: data.length } })
}

export async function getCity(req, res) {
  const data = await getCityDetail(req.validatedParams.slug)

  if (!data) {
    throw new ApiError(404, 'Cidade não encontrada.')
  }

  res.json({ data })
}
