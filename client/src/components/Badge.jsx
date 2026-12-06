import { RATING_TONES, SEA_STATE_TONES } from '../lib/constants.js'

const TONES = {
  neutral: 'bg-ink-100 text-ink-600 dark:bg-white/10 dark:text-ink-200',
  brand: 'bg-brand-50 text-brand-700 dark:bg-brand-400/15 dark:text-brand-200',
  success: 'bg-brand-50 text-brand-700 dark:bg-brand-400/15 dark:text-brand-200',
  warning: 'bg-ink-100 text-ink-600 dark:bg-white/10 dark:text-ink-200',
  danger: 'bg-coral-50 text-coral-700 dark:bg-coral-400/15 dark:text-coral-200',
  info: 'bg-brand-50 text-brand-700 dark:bg-brand-400/15 dark:text-brand-200',
}

export function Badge({ children, tone = 'neutral', dot = false, className = '' }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium leading-none ${TONES[tone]} ${className}`}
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
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-medium leading-none ${TONES[tone]} ${className}`}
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
