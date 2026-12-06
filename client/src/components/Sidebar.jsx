import {
  BellRing,
  Heart,
  LayoutDashboard,
  LogOut,
  MapPin,
  Settings,
  Waves,
  X,
} from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'
import Avatar from './Avatar.jsx'
import Logo from './Logo.jsx'

const NAV_ITEMS = [
  { to: '/', label: 'Visão geral', icon: LayoutDashboard, end: true },
  { to: '/cidades', label: 'Cidades', icon: MapPin },
  { to: '/praias', label: 'Praias', icon: Waves },
  { to: '/favoritos', label: 'Favoritos', icon: Heart },
  { to: '/alertas', label: 'Alertas', icon: BellRing },
  { to: '/configuracoes', label: 'Configurações', icon: Settings },
]

export default function Sidebar({ open, onClose }) {
  const { user, logout } = useAuth()

  return (
    <>
      <div
        className={`fixed inset-0 z-40 bg-black/20 backdrop-blur-sm transition-opacity duration-200 lg:hidden ${
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        id="app-sidebar"
        aria-label="Navegação principal"
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-black/5 bg-white/85 backdrop-blur-xl transition-transform duration-200 ease-out lg:z-30 lg:translate-x-0 dark:border-white/10 dark:bg-black/80 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 shrink-0 items-center justify-between px-5">
          <Logo />
          <button
            type="button"
            onClick={onClose}
            className="grid h-9 w-9 place-items-center rounded-full text-ink-500 transition-colors hover:bg-ink-100 hover:text-ink-950 lg:hidden dark:text-ink-300 dark:hover:bg-white/10 dark:hover:text-white"
            aria-label="Fechar menu"
          >
            <X className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-5" aria-label="Menu principal">
          <p className="mb-2 px-3 text-[10px] font-medium uppercase tracking-[0.14em] text-ink-500 dark:text-ink-300">
            Navegação
          </p>
          <div className="space-y-1">
            {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={onClose}
                className={({ isActive }) =>
                  `group flex items-center gap-3 rounded-full px-3.5 py-2.5 text-[13px] font-medium transition-colors duration-200 ${
                    isActive
                      ? 'bg-surface text-ink-950 dark:bg-white/10 dark:text-white'
                      : 'text-ink-500 hover:bg-ink-50 hover:text-ink-950 dark:text-ink-300 dark:hover:bg-white/[0.06] dark:hover:text-white'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      className={`h-[18px] w-[18px] transition-colors ${
                        isActive
                          ? 'text-brand-600 dark:text-brand-300'
                          : 'text-ink-500 group-hover:text-ink-600 dark:text-ink-300 dark:group-hover:text-ink-200'
                      }`}
                      strokeWidth={1.7}
                      aria-hidden="true"
                    />
                    {label}
                  </>
                )}
              </NavLink>
            ))}
          </div>
        </nav>

        <div className="shrink-0 p-4">
          <div className="flex items-center gap-3 rounded-2xl bg-surface px-3 py-3 dark:bg-white/[0.06]">
            <Avatar name={user?.name} size="md" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-medium text-ink-950 dark:text-white">
                {user?.name}
              </p>
              <p className="truncate text-[11px] text-ink-500 dark:text-ink-300">
                {user?.email}
              </p>
            </div>
            <button
              type="button"
              onClick={logout}
              className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-ink-500 transition-colors hover:bg-white hover:text-coral-600 dark:hover:bg-white/10 dark:hover:text-coral-300"
              aria-label="Sair da conta"
              title="Sair"
            >
              <LogOut className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
            </button>
          </div>
          <p className="mt-3 px-1 text-[10px] text-ink-500 dark:text-ink-300">
            Litoral Norte Weather · clima e mar
          </p>
        </div>
      </aside>
    </>
  )
}
