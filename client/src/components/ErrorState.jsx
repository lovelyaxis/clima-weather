import { CircleAlert, RefreshCw } from 'lucide-react'
import Button from './Button.jsx'

export default function ErrorState({
  title = 'Não foi possível carregar os dados',
  message,
  onRetry,
  className = '',
}) {
  return (
    <div
      className={`card flex flex-col items-center justify-center px-6 py-14 text-center ${className}`}
      role="alert"
    >
      <span className="mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-coral-50 text-coral-600 ring-1 ring-coral-200/70 dark:bg-coral-400/10 dark:text-coral-300 dark:ring-coral-400/20">
        <CircleAlert className="h-6 w-6" aria-hidden="true" />
      </span>
      <h2 className="text-base font-bold text-ink-950 dark:text-white">{title}</h2>
      {message ? (
        <p className="mt-1.5 max-w-md text-sm leading-6 text-slate-500 dark:text-slate-400">
          {message}
        </p>
      ) : null}
      {onRetry ? (
        <Button
          variant="secondary"
          size="sm"
          icon={RefreshCw}
          onClick={onRetry}
          className="mt-5"
        >
          Tentar novamente
        </Button>
      ) : null}
    </div>
  )
}
