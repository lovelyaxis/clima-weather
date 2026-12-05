import { prisma } from '../lib/prisma.js'
import { serializeCity } from '../services/serializers.js'
import { getHistory } from '../services/weatherData.js'
import { ApiError } from '../utils/ApiError.js'
import { parseId } from '../utils/parseId.js'

const HISTORY_LIMIT = 50
const DEDUPE_WINDOW_MS = 2 * 60 * 1000

function presentEntry(entry) {
  return {
    id: entry.id,
    query: entry.query,
    city: serializeCity(entry.city),
    createdAt: entry.createdAt,
  }
}

export async function listHistory(req, res) {
  const data = await getHistory(req.user.id, req.validatedQuery.limit)

  res.json({ data, meta: { total: data.length } })
}

export async function createHistory(req, res) {
  const { cityId, query } = req.body
  let city = null

  if (cityId) {
    city = await prisma.city.findUnique({ where: { id: cityId } })

    if (!city) {
      throw new ApiError(404, 'Cidade não encontrada.')
    }

    const recent = await prisma.searchHistory.findFirst({
      where: {
        userId: req.user.id,
        cityId,
        createdAt: { gte: new Date(Date.now() - DEDUPE_WINDOW_MS) },
      },
      include: { city: true },
      orderBy: { createdAt: 'desc' },
    })

    if (recent) {
      return res.json({
        data: presentEntry(recent),
        meta: { deduplicated: true },
      })
    }
  }

  const entry = await prisma.searchHistory.create({
    data: {
      userId: req.user.id,
      cityId: cityId ?? null,
      query: query ?? city?.name ?? 'Busca',
    },
    include: { city: true },
  })

  const overflow = await prisma.searchHistory.findMany({
    where: { userId: req.user.id },
    orderBy: { createdAt: 'desc' },
    skip: HISTORY_LIMIT,
    select: { id: true },
  })

  if (overflow.length > 0) {
    await prisma.searchHistory.deleteMany({
      where: { id: { in: overflow.map((item) => item.id) } },
    })
  }

  res.status(201).json({ data: presentEntry(entry) })
}

export async function deleteHistory(req, res) {
  const id = parseId(req.params.id, 'registro de histórico')

  const entry = await prisma.searchHistory.findFirst({
    where: { id, userId: req.user.id },
    select: { id: true },
  })

  if (!entry) {
    throw new ApiError(404, 'Registro de histórico não encontrado.')
  }

  await prisma.searchHistory.delete({ where: { id } })
  res.status(204).send()
}

export async function clearHistory(req, res) {
  await prisma.searchHistory.deleteMany({ where: { userId: req.user.id } })
  res.status(204).send()
}
