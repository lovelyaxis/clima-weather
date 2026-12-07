import { ArrowUpRight, LoaderCircle } from 'lucide-react'

const VARIANTS = {
  primary:
    'bg-brand-600 text-white hover:bg-brand-500 active:bg-brand-700 dark:bg-brand-500 dark:hover:bg-brand-400',
  secondary:
    'text-brand-600 hover:text-brand-700 dark:text-brand-300 dark:hover:text-brand-200',
  ghost:
    'text-ink-600 hover:bg-ink-100 hover:text-ink-950 dark:text-ink-300 dark:hover:bg-white/10 dark:hover:text-white',
  danger:
    'bg-coral-600 text-white hover:bg-coral-700 active:bg-coral-800 dark:bg-coral-500 dark:hover:bg-coral-400',
  softDanger:
    'text-coral-600 hover:bg-coral-50 dark:text-coral-300 dark:hover:bg-coral-400/10',
  softBrand:
    'text-brand-600 hover:bg-brand-50 dark:text-brand-300 dark:hover:bg-brand-400/10',
}

const SIZES = {
  sm: 'h-9 px-4 text-[13px]',
  md: 'h-11 px-5 text-[15px]',
  lg: 'h-12 px-6 text-[15px]',
  icon: 'h-10 w-10 p-0',
}

export default function Button({
  as: Component = 'button',
  variant = 'primary',
  size = 'md',
  loading = false,
  icon: Icon,
  children,
  className = '',
  disabled,
  fullWidth = false,
  type = 'button',
  ...props
}) {
  const isDisabled = disabled || loading
  const isSecondary = variant === 'secondary'
  const LeadingIcon = isSecondary ? null : Icon

  return (
    <Component
      type={Component === 'button' ? type : undefined}
      disabled={Component === 'button' ? isDisabled : undefined}
      aria-disabled={isDisabled || undefined}
      aria-busy={loading || undefined}
      className={`btn-motion inline-flex shrink-0 items-center justify-center gap-2 rounded-full font-medium transition hover:scale-[1.02] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 ${VARIANTS[variant]} ${SIZES[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {loading ? (
        <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
      ) : LeadingIcon ? (
        <LeadingIcon className="h-4 w-4" aria-hidden="true" />
      ) : null}
      {children}
      {isSecondary ? (
        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
      ) : null}
    </Component>
  )
}
