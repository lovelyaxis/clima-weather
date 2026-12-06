import { LoaderCircle } from 'lucide-react'
import Logo from './Logo.jsx'

export default function FullPageLoader({ label = 'Carregando...' }) {
  return (
    <div
      className="flex min-h-screen flex-col items-center justify-center gap-5 bg-canvas dark:bg-canvas-dark"
      role="status"
      aria-live="polite"
    >
      <Logo />
      <div className="flex items-center gap-2 text-sm text-ink-500 dark:text-ink-300">
        <LoaderCircle
          className="h-4 w-4 animate-spin text-brand-600 dark:text-brand-300"
          strokeWidth={1.8}
          aria-hidden="true"
        />
        {label}
      </div>
    </div>
  )
}
