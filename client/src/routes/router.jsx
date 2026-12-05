import { createBrowserRouter } from 'react-router-dom'
import AppLayout from '../layouts/AppLayout.jsx'
import AuthLayout from '../layouts/AuthLayout.jsx'
import Alerts from '../pages/Alerts.jsx'
import BeachDetail from '../pages/BeachDetail.jsx'
import Beaches from '../pages/Beaches.jsx'
import Cities from '../pages/Cities.jsx'
import CityDetail from '../pages/CityDetail.jsx'
import Dashboard from '../pages/Dashboard.jsx'
import Favorites from '../pages/Favorites.jsx'
import Login from '../pages/Login.jsx'
import NotFound from '../pages/NotFound.jsx'
import Register from '../pages/Register.jsx'
import Settings from '../pages/Settings.jsx'
import ProtectedRoute from './ProtectedRoute.jsx'
import PublicRoute from './PublicRoute.jsx'

export const router = createBrowserRouter([
  {
    element: <PublicRoute />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          { path: '/login', element: <Login /> },
          { path: '/register', element: <Register /> },
        ],
      },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { index: true, element: <Dashboard /> },
          { path: 'cidades', element: <Cities /> },
          { path: 'cidades/:slug', element: <CityDetail /> },
          { path: 'praias', element: <Beaches /> },
          { path: 'praias/:slug', element: <BeachDetail /> },
          { path: 'favoritos', element: <Favorites /> },
          { path: 'alertas', element: <Alerts /> },
          { path: 'configuracoes', element: <Settings /> },
        ],
      },
    ],
  },
  {
    path: '*',
    element: <NotFound />,
  },
])
