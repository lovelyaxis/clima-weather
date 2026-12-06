import { getInitials } from '../lib/format.js'

const SIZES = {
  sm: 'h-8 w-8 text-[11px]',
  md: 'h-10 w-10 text-xs',
  lg: 'h-12 w-12 text-sm',
  xl: 'h-16 w-16 text-base',
}

export default function Avatar({ name = '', size = 'md', className = '' }) {
  return (
    <span
      role="img"
      aria-label={name}
      className={`inline-grid shrink-0 place-items-center rounded-full bg-brand-50 font-medium text-brand-700 dark:bg-brand-400/15 dark:text-brand-200 ${SIZES[size]} ${className}`}
    >
      {getInitials(name) || '?'}
    </span>
  )
}
