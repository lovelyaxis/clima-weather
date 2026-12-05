import { prisma } from '../lib/prisma.js'
import { serializeCity } from '../services/serializers.js'
import { getAlertSummaries } from '../services/weatherData.js'
import { ApiError } from '../utils/ApiError.js'
import { parseId } from '../utils/parseId.js'

function presentAlert(alert) {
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
    createdAt: alert.createdAt,
    updatedAt: alert.updatedAt,
  }
}

function hasThreshold(data) {
  return [data.rainProbability, data.windSpeed, data.waveHeight].some(
    (value) => value !== null && value !== undefined,
  )
}

async function ensureCity(cityId) {
  const city = await prisma.city.findUnique({
    where: { id: cityId },
    select: { id: true },
  })

  if (!city) {
    throw new ApiError(404, 'Cidade não encontrada.')
  }
}

export async function listAlerts(req, res) {
  const data = await getAlertSummaries(req.user.id)

  res.json({ data, meta: { total: data.length } })
}

export async function createAlert(req, res) {
  const { cityId } = req.body
  await ensureCity(cityId)

  const alert = await prisma.alert.create({
    data: {
      name: req.body.name,
      rainProbability: req.body.rainProbability ?? null,
      windSpeed: req.body.windSpeed ?? null,
      waveHeight: req.body.waveHeight ?? null,
      active: req.body.active ?? true,
      cityId,
      userId: req.user.id,
    },
    include: { city: true },
  })

  res.status(201).json({ data: presentAlert(alert) })
}

export async function updateAlert(req, res) {
  const id = parseId(req.params.id, 'alerta')

  const alert = await prisma.alert.findFirst({
    where: { id, userId: req.user.id },
    include: { city: true },
  })

  if (!alert) {
    throw new ApiError(404, 'Alerta não encontrado.')
  }

  if (req.body.cityId !== undefined) {
    await ensureCity(req.body.cityId)
  }

  const merged = {
    rainProbability: alert.rainProbability,
    windSpeed: alert.windSpeed,
    waveHeight: alert.waveHeight,
    ...req.body,
  }

  if (!hasThreshold(merged)) {
    throw new ApiError(
      400,
      'Defina pelo menos uma condição: chuva, vento ou ondas.',
      { fieldErrors: { _form: ['Defina pelo menos uma condição: chuva, vento ou ondas.'] } },
    )
  }

  const updated = await prisma.alert.update({
    where: { id },
    data: req.body,
    include: { city: true },
  })

  res.json({ data: presentAlert(updated) })
}

export async function deleteAlert(req, res) {
  const id = parseId(req.params.id, 'alerta')

  const alert = await prisma.alert.findFirst({
    where: { id, userId: req.user.id },
    select: { id: true },
  })

  if (!alert) {
    throw new ApiError(404, 'Alerta não encontrado.')
  }

  await prisma.alert.delete({ where: { id } })
  res.status(204).send()
}
