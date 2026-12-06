import { Menu, Moon, Sun } from 'lucide-react'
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
    <header className="sticky top-0 z-20 border-b border-black/5 bg-white/70 backdrop-blur-xl dark:border-white/10 dark:bg-black/70">
      <div className="flex h-14 items-center gap-2 px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onMenuClick}
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-ink-500 transition-colors hover:bg-ink-100 hover:text-ink-950 lg:hidden dark:text-ink-300 dark:hover:bg-white/10 dark:hover:text-white"
          aria-label="Abrir menu de navegação"
          aria-controls="app-sidebar"
        >
          <Menu className="h-5 w-5" strokeWidth={1.8} aria-hidden="true" />
        </button>

        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-medium text-ink-950 dark:text-white">
            {getPageLabel(pathname)}
          </p>
          <p className="hidden text-[10px] text-ink-500 sm:block dark:text-ink-300">
            {formatLongDate()}
          </p>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={toggleTheme}
            className="grid h-9 w-9 place-items-center rounded-full text-ink-500 transition-colors hover:bg-ink-100 hover:text-ink-950 dark:text-ink-300 dark:hover:bg-white/10 dark:hover:text-white"
            aria-label={isDark ? 'Ativar tema claro' : 'Ativar tema escuro'}
            title={isDark ? 'Tema claro' : 'Tema escuro'}
          >
            {isDark ? (
              <Sun className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
            )}
          </button>

          <Link
            to="/configuracoes"
            className="ml-1 rounded-full transition-opacity hover:opacity-70"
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
