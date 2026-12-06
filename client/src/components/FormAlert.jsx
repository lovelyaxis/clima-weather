import { CircleAlert } from 'lucide-react'

export default function FormAlert({ message, className = '' }) {
  if (!message) return null

  return (
    <div
      role="alert"
      className={`flex items-start gap-2.5 rounded-xl bg-coral-50 px-4 py-3 text-xs font-medium leading-5 text-coral-800 dark:bg-coral-400/10 dark:text-coral-200 ${className}`}
    >
      <CircleAlert
        className="mt-0.5 h-4 w-4 shrink-0"
        strokeWidth={1.7}
        aria-hidden="true"
      />
      <span>{message}</span>
    </div>
  )
}
