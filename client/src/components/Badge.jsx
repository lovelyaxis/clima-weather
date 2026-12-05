import { RATING_TONES, SEA_STATE_TONES } from '../lib/constants.js'

const TONES = {
  neutral:
    'bg-slate-100 text-slate-600 ring-slate-200 dark:bg-slate-500/10 dark:text-slate-300 dark:ring-slate-500/20',
  brand:
    'bg-brand-50 text-brand-800 ring-brand-200/70 dark:bg-brand-400/10 dark:text-brand-300 dark:ring-brand-400/20',
  success:
    'bg-emerald-50 text-emerald-700 ring-emerald-200/70 dark:bg-emerald-400/10 dark:text-emerald-300 dark:ring-emerald-400/20',
  warning:
    'bg-amber-50 text-amber-700 ring-amber-200/70 dark:bg-amber-400/10 dark:text-amber-300 dark:ring-amber-400/20',
  danger:
    'bg-coral-50 text-coral-700 ring-coral-200 dark:bg-coral-400/10 dark:text-coral-300 dark:ring-coral-400/20',
  info: 'bg-sky-50 text-sky-700 ring-sky-200/70 dark:bg-sky-400/10 dark:text-sky-300 dark:ring-sky-400/20',
}

export function Badge({ children, tone = 'neutral', dot = false, className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none ring-1 ring-inset ${TONES[tone]} ${className}`}
    >
      {dot ? <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" /> : null}
      {children}
    </span>
  )
}

export function RatingBadge({ rating, label, className = '' }) {
  if (!rating) return null

  const tone = RATING_TONES[rating.level] ?? 'neutral'

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-[10px] font-bold leading-none ring-1 ring-inset ${TONES[tone]} ${className}`}
      title={rating.description}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
      {label}: {rating.label}
    </span>
  )
}

export function SeaStateBadge({ seaState, className = '' }) {
  if (!seaState) return null

  const tone = SEA_STATE_TONES[seaState.level] ?? 'neutral'

  return (
    <Badge tone={tone} dot className={className}>
      Mar {seaState.label.toLowerCase()}
    </Badge>
  )
}
