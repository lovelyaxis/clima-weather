import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'

const ISSUER = 'litoral-norte-weather'

export function signAccessToken(user) {
  return jwt.sign({ email: user.email }, env.JWT_SECRET, {
    subject: String(user.id),
    issuer: ISSUER,
    expiresIn: env.JWT_EXPIRES_IN,
  })
}

export function verifyAccessToken(token) {
  return jwt.verify(token, env.JWT_SECRET, { issuer: ISSUER })
}
