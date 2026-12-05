import { CircleAlert, CircleCheck, Info, X } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ToastContext } from './toast-context.js'

const TOAST_TYPES = {
  success: {
    icon: CircleCheck,
    iconClass: 'text-emerald-600 dark:text-emerald-400',
    container:
      'border-emerald-200/80 bg-white dark:border-emerald-400/20 dark:bg-ink-950',
  },
  error: {
    icon: CircleAlert,
    iconClass: 'text-coral-600 dark:text-coral-400',
    container: 'border-coral-200/80 bg-white dark:border-coral-400/25 dark:bg-ink-950',
  },
  info: {
    icon: Info,
    iconClass: 'text-sky-600 dark:text-sky-400',
    container: 'border-sky-200/80 bg-white dark:border-sky-400/20 dark:bg-ink-950',
  },
}

function ToastViewport({ toasts, onDismiss }) {
  return (
    <div
      className="pointer-events-none fixed inset-x-4 bottom-4 z-[70] flex flex-col items-stretch gap-2 sm:inset-x-auto sm:right-6 sm:w-full sm:max-w-sm"
      aria-live="polite"
      aria-label="Notificações"
    >
      {toasts.map((toast) => {
        const config = TOAST_TYPES[toast.type] ?? TOAST_TYPES.info
        const Icon = config.icon

        return (
          <div
            key={toast.id}
            role={toast.type === 'error' ? 'alert' : 'status'}
            className={`pointer-events-auto flex animate-fade-up items-start gap-3 rounded-2xl border p-4 shadow-lift ${config.container}`}
          >
            <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${config.iconClass}`} aria-hidden="true" />
            <p className="flex-1 text-sm font-medium leading-6 text-ink-900 dark:text-slate-100">
              {toast.message}
            </p>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-white/5 dark:hover:text-slate-200"
              aria-label="Fechar notificação"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )
      })}
    </div>
  )
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const timers = useRef(new Map())
  const nextId = useRef(0)

  const removeToast = useCallback((id) => {
    const timer = timers.current.get(id)
    if (timer) {
      clearTimeout(timer)
      timers.current.delete(id)
    }
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const pushToast = useCallback(
    (type, message, { duration } = {}) => {
      const id = ++nextId.current
      setToasts((current) => [...current, { id, type, message }])

      const timer = setTimeout(
        () => removeToast(id),
        duration ?? (type === 'error' ? 5500 : 4000),
      )
      timers.current.set(id, timer)

      return id
    },
    [removeToast],
  )

  useEffect(() => {
    const activeTimers = timers.current
    return () => {
      activeTimers.forEach((timer) => clearTimeout(timer))
      activeTimers.clear()
    }
  }, [])

  const toast = useMemo(
    () => ({
      success: (message, options) => pushToast('success', message, options),
      error: (message, options) => pushToast('error', message, options),
      info: (message, options) => pushToast('info', message, options),
    }),
    [pushToast],
  )

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <ToastViewport toasts={toasts} onDismiss={removeToast} />
    </ToastContext.Provider>
  )
}
