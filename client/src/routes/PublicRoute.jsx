import { Navigate, Outlet } from 'react-router-dom'
import FullPageLoader from '../components/FullPageLoader.jsx'
import { useAuth } from '../hooks/useAuth.js'

export default function PublicRoute() {
  const { user, loading } = useAuth()

  if (loading) {
    return <FullPageLoader label="Verificando sua sessão..." />
  }

  if (user) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}
