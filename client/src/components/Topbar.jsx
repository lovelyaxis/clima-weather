import { Compass, Menu, Moon, Sun } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth.js'
import { useTheme } from '../hooks/useTheme.js'
import { formatLongDate } from '../lib/format.js'
import Avatar from './Avatar.jsx'

function getPageLabel(pathname) {
  if (pathname.startsWith('/cidades/')) return 'Detalhes da cidade'
  if (pathname.startsWith('/praias/')) return 'Detalhes da praia'
  if (pathname === '/cidades') return 'Cidades'
  if (pathname === '/praias') return 'Praias'
  if (pathname === '/favoritos') return 'Favoritos'
  if (pathname === '/alertas') return 'Alertas'
  if (pathname === '/configuracoes') return 'Configurações'
  return 'Visão geral'
}

export default function Topbar({ onMenuClick }) {
  const { pathname } = useLocation()
  const { user } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const isDark = theme === 'dark'

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/70 bg-canvas/85 backdrop-blur-xl dark:border-white/5 dark:bg-canvas-dark/85">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onMenuClick}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-slate-500 transition hover:bg-white hover:text-ink-950 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white lg:hidden"
          aria-label="Abrir menu de navegação"
          aria-controls="app-sidebar"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold text-ink-950 dark:text-white">
            {getPageLabel(pathname)}
          </p>
          <p className="hidden text-[11px] capitalize text-slate-500 sm:block dark:text-slate-400">
            {formatLongDate()}
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={toggleTheme}
            className="grid h-9 w-9 place-items-center rounded-xl text-slate-500 transition hover:bg-white hover:text-ink-950 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
            aria-label={isDark ? 'Ativar tema claro' : 'Ativar tema escuro'}
            title={isDark ? 'Tema claro' : 'Tema escuro'}
          >
            {isDark ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <Link
            to="/cidades"
            className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-brand-600 px-3 text-xs font-bold text-white shadow-sm transition hover:bg-brand-700 dark:bg-brand-500 dark:text-ink-950 dark:hover:bg-brand-400"
          >
            <Compass className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">Explorar</span>
          </Link>

          <Link
            to="/configuracoes"
            className="ml-1 rounded-full transition hover:opacity-85"
            aria-label="Abrir configurações da conta"
            title="Minha conta"
          >
            <Avatar name={user?.name} size="sm" />
          </Link>
        </div>
      </div>
    </header>
  )
}
