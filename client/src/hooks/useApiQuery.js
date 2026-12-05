import { useCallback, useEffect, useState } from 'react'
import { api } from '../services/api.js'

export function useApiQuery(path) {
  const [version, setVersion] = useState(0)
  const [state, setState] = useState({
    path: null,
    version: 0,
    payload: null,
    error: null,
  })

  useEffect(() => {
    if (!path) return undefined

    const controller = new AbortController()
    let active = true

    api
      .get(path, { signal: controller.signal })
      .then((payload) => {
        if (active) {
          setState({ path, version, payload, error: null })
        }
      })
      .catch((error) => {
        if (active && error.name !== 'AbortError') {
          setState({ path, version, payload: null, error })
        }
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [path, version])

  const reload = useCallback(() => setVersion((current) => current + 1), [])

  const current = path && state.path === path ? state : null

  return {
    data: current?.payload?.data ?? null,
    meta: current?.payload?.meta ?? null,
    error: current?.error ?? null,
    loading: Boolean(path) && !current,
    refreshing: Boolean(current) && current.version !== version,
    reload,
  }
}
