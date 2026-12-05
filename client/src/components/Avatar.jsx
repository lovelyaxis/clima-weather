import { getInitials } from '../lib/format.js'

const SIZES = {
  sm: 'h-8 w-8 text-[11px]',
  md: 'h-10 w-10 text-xs',
  lg: 'h-12 w-12 text-sm',
  xl: 'h-16 w-16 text-lg',
}

const PALETTES = [
  'from-brand-400 to-brand-700',
  'from-coral-400 to-coral-600',
  'from-sky-400 to-indigo-600',
  'from-amber-400 to-orange-600',
]

export default function Avatar({ name = '', size = 'md', className = '' }) {
  const index =
    [...name].reduce((total, character) => total + character.charCodeAt(0), 0) %
    PALETTES.length

  return (
    <span
      role="img"
      aria-label={name}
      className={`inline-grid shrink-0 place-items-center rounded-full bg-gradient-to-br font-bold text-white shadow-sm ring-2 ring-white/70 dark:ring-white/10 ${PALETTES[index]} ${SIZES[size]} ${className}`}
    >
      {getInitials(name) || '?'}
    </span>
  )
}
