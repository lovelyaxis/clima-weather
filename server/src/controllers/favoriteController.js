import { prisma } from '../lib/prisma.js'
import {
  getFavoriteIds,
  getFavoriteSummaries,
} from '../services/weatherData.js'
import { serializeBeach, serializeCity } from '../services/serializers.js'
import { ApiError } from '../utils/ApiError.js'
import { parseId } from '../utils/parseId.js'

export async function listFavorites(req, res) {
  const data = await getFavoriteSummaries(req.user.id)

  res.json({ data, meta: { total: data.length } })
}

export async function listFavoriteIds(req, res) {
  const data = await getFavoriteIds(req.user.id)

  res.json({ data })
}

export async function createFavorite(req, res) {
  const { cityId, beachId } = req.body

  if (cityId) {
    const city = await prisma.city.findUnique({
      where: { id: cityId },
      select: { id: true, name: true },
    })

    if (!city) {
      throw new ApiError(404, 'Cidade não encontrada.')
    }

    const existing = await prisma.favorite.findFirst({
      where: { userId: req.user.id, cityId },
      select: { id: true },
    })

    if (existing) {
      throw new ApiError(409, `${city.name} já está nos seus favoritos.`)
    }

    const favorite = await prisma.favorite.create({
      data: { userId: req.user.id, cityId },
      include: { city: true },
    })

    return res.status(201).json({
      data: {
        id: favorite.id,
        type: 'city',
        createdAt: favorite.createdAt,
        city: serializeCity(favorite.city),
        beach: null,
      },
    })
  }

  const beach = await prisma.beach.findUnique({
    where: { id: beachId },
    include: { city: true },
  })

  if (!beach) {
    throw new ApiError(404, 'Praia não encontrada.')
  }

  const existing = await prisma.favorite.findFirst({
    where: { userId: req.user.id, beachId },
    select: { id: true },
  })

  if (existing) {
    throw new ApiError(409, `${beach.name} já está nos seus favoritos.`)
  }

  const favorite = await prisma.favorite.create({
    data: { userId: req.user.id, beachId },
    include: { beach: { include: { city: true } } },
  })

  return res.status(201).json({
    data: {
      id: favorite.id,
      type: 'beach',
      createdAt: favorite.createdAt,
      city: serializeCity(favorite.beach.city),
      beach: serializeBeach(favorite.beach),
    },
  })
}

export async function deleteFavorite(req, res) {
  const id = parseId(req.params.id, 'favorito')

  const favorite = await prisma.favorite.findFirst({
    where: { id, userId: req.user.id },
    select: { id: true },
  })

  if (!favorite) {
    throw new ApiError(404, 'Favorito não encontrado.')
  }

  await prisma.favorite.delete({ where: { id } })
  res.status(204).send()
}
