import { useCallback, useEffect, useMemo, useState } from 'react'
import { AUTH_UNAUTHORIZED_EVENT, TOKEN_STORAGE_KEY } from '../lib/constants.js'
import { api } from '../services/api.js'
import { AuthContext } from './auth-context.js'

export function AuthProvider({ children }) {
  const [initialToken] = useState(() => localStorage.getItem(TOKEN_STORAGE_KEY))
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(Boolean(initialToken))

  useEffect(() => {
    if (!initialToken) return undefined

    const controller = new AbortController()
    let active = true

    api
      .get('/auth/me', { signal: controller.signal })
      .then((payload) => {
        if (!active) return
        setUser(payload.data.user)
        setLoading(false)
      })
      .catch((error) => {
        if (!active || error.name === 'AbortError') return
        localStorage.removeItem(TOKEN_STORAGE_KEY)
        setUser(null)
        setLoading(false)
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [initialToken])

  useEffect(() => {
    function handleUnauthorized() {
      localStorage.removeItem(TOKEN_STORAGE_KEY)
      setUser(null)
      setLoading(false)
    }

    window.addEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized)
    return () => window.removeEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized)
  }, [])

  const login = useCallback(async (credentials) => {
    const payload = await api.post('/auth/login', credentials)
    localStorage.setItem(TOKEN_STORAGE_KEY, payload.data.token)
    setUser(payload.data.user)
    setLoading(false)
    return payload.data.user
  }, [])

  const register = useCallback(async (data) => {
    const payload = await api.post('/auth/register', data)
    localStorage.setItem(TOKEN_STORAGE_KEY, payload.data.token)
    setUser(payload.data.user)
    setLoading(false)
    return payload.data.user
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY)
    setUser(null)
    setLoading(false)
  }, [])

  const updateUser = useCallback((nextUser) => {
    setUser(nextUser)
  }, [])

  const value = useMemo(
    () => ({ user, loading, login, register, logout, updateUser }),
    [user, loading, login, register, logout, updateUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
