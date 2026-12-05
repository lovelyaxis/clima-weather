import { CircleAlert } from 'lucide-react'

export default function FormAlert({ message, className = '' }) {
  if (!message) return null

  return (
    <div
      role="alert"
      className={`flex items-start gap-2.5 rounded-xl border border-coral-200 bg-coral-50 px-3.5 py-3 text-xs font-medium leading-5 text-coral-800 dark:border-coral-400/20 dark:bg-coral-400/10 dark:text-coral-200 ${className}`}
    >
      <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{message}</span>
    </div>
  )
}
