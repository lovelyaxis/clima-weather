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
      className={`flex flex-col items-center justify-center rounded-[22px] bg-surface px-6 py-20 text-center dark:bg-surface-dark ${className}`}
      role="alert"
    >
      <CircleAlert
        className="mb-5 h-7 w-7 text-coral-600 dark:text-coral-300"
        strokeWidth={1.5}
        aria-hidden="true"
      />
      <h2 className="text-xl font-semibold text-ink-950 dark:text-white">{title}</h2>
      {message ? (
        <p className="mt-2 max-w-md text-[15px] leading-6 text-ink-500 dark:text-ink-300">
          {message}
        </p>
      ) : null}
      {onRetry ? (
        <Button
          variant="secondary"
          size="sm"
          icon={RefreshCw}
          onClick={onRetry}
          className="mt-6"
        >
          Tentar novamente
        </Button>
      ) : null}
    </div>
  )
}
