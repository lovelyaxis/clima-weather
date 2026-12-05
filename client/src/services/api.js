import { AUTH_UNAUTHORIZED_EVENT, TOKEN_STORAGE_KEY } from '../lib/constants.js'

const API_URL = import.meta.env.VITE_API_URL ?? '/api'

export class ApiError extends Error {
  constructor(message, { status = 0, details = null } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.details = details
  }
}

export function buildQuery(params = {}) {
  const search = new URLSearchParams()

  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue
    search.set(key, String(value))
  }

  const query = search.toString()
  return query ? `?${query}` : ''
}

async function request(path, { method = 'GET', body, headers = {}, signal } = {}) {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY)
  const config = {
    method,
    signal,
    headers: {
      Accept: 'application/json',
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
  }

  if (body !== undefined) {
    config.body = JSON.stringify(body)
  }

  let response

  try {
    response = await fetch(`${API_URL}${path}`, config)
  } catch (error) {
    if (error.name === 'AbortError') throw error
    throw new ApiError(
      'Não foi possível conectar à API. Verifique se o servidor está rodando.',
    )
  }

  if (response.status === 204) {
    return null
  }

  const text = await response.text()
  let payload = null

  if (text) {
    try {
      payload = JSON.parse(text)
    } catch {
      payload = null
    }
  }

  if (!response.ok) {
    if (response.status === 401 && token && !path.startsWith('/auth/login')) {
      window.dispatchEvent(new Event(AUTH_UNAUTHORIZED_EVENT))
    }

    throw new ApiError(payload?.error?.message ?? 'Não foi possível concluir a operação.', {
      status: response.status,
      details: payload?.error?.details ?? null,
    })
  }

  return payload
}

export const api = {
  get: (path, options) => request(path, { ...options, method: 'GET' }),
  post: (path, body, options) => request(path, { ...options, method: 'POST', body }),
  patch: (path, body, options) => request(path, { ...options, method: 'PATCH', body }),
  delete: (path, options) => request(path, { ...options, method: 'DELETE' }),
}
