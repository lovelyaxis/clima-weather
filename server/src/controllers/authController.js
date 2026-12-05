import bcrypt from 'bcryptjs'
import { prisma } from '../lib/prisma.js'
import { signAccessToken } from '../lib/jwt.js'
import { ApiError } from '../utils/ApiError.js'
import { publicUserSelect } from '../utils/publicUser.js'

const SALT_ROUNDS = 12

function authPayload(user) {
  return { token: signAccessToken(user), user }
}

export async function register(req, res) {
  const { name, email, password } = req.body

  const existing = await prisma.user.findUnique({ where: { email }, select: { id: true } })
  if (existing) {
    throw new ApiError(409, 'Já existe uma conta com este e-mail.')
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS)
  const user = await prisma.user.create({
    data: { name, email, password: passwordHash },
    select: publicUserSelect,
  })

  res.status(201).json({ data: authPayload(user) })
}

export async function login(req, res) {
  const { email, password } = req.body

  const user = await prisma.user.findUnique({ where: { email } })
  const passwordMatches = user ? await bcrypt.compare(password, user.password) : false

  if (!user || !passwordMatches) {
    throw new ApiError(401, 'E-mail ou senha inválidos.')
  }

  const { password: _password, ...publicUser } = user
  res.json({ data: authPayload(publicUser) })
}

export async function me(req, res) {
  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: publicUserSelect,
  })

  if (!user) {
    throw new ApiError(401, 'Sessão inválida. Entre novamente.')
  }

  res.json({ data: { user } })
}

export async function updateProfile(req, res) {
  const { name, email, temperatureUnit, windUnit } = req.body

  const user = await prisma.user.update({
    where: { id: req.user.id },
    data: {
      ...(name !== undefined ? { name } : {}),
      ...(email !== undefined ? { email } : {}),
      ...(temperatureUnit !== undefined ? { temperatureUnit } : {}),
      ...(windUnit !== undefined ? { windUnit } : {}),
    },
    select: publicUserSelect,
  })

  res.json({ data: { user } })
}

export async function changePassword(req, res) {
  const { currentPassword, newPassword } = req.body

  const user = await prisma.user.findUnique({ where: { id: req.user.id } })
  if (!user) {
    throw new ApiError(401, 'Sessão inválida. Entre novamente.')
  }

  const passwordMatches = await bcrypt.compare(currentPassword, user.password)
  if (!passwordMatches) {
    throw new ApiError(400, 'A senha atual está incorreta.', {
      fieldErrors: { currentPassword: ['A senha atual está incorreta.'] },
    })
  }

  const passwordHash = await bcrypt.hash(newPassword, SALT_ROUNDS)
  await prisma.user.update({ where: { id: user.id }, data: { password: passwordHash } })

  res.json({ data: { message: 'Senha atualizada com sucesso.' } })
}
