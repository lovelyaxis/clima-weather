export default function Logo({ inverted = false, className = '' }) {
  return (
    <div
      className={`flex items-center gap-2.5 ${className}`}
      aria-label="Litoral Norte Weather"
    >
      <span className="h-2 w-2 shrink-0 rounded-full bg-brand-500" aria-hidden="true" />
      <span
        className={`text-[17px] font-semibold tracking-[-0.02em] ${
          inverted ? 'text-white' : 'text-ink-950 dark:text-white'
        }`}
      >
        Litoral Norte
        <span
          className={`ml-1.5 text-[13px] font-normal tracking-normal ${
            inverted ? 'text-ink-300' : 'text-ink-500 dark:text-ink-300'
          }`}
        >
          Weather
        </span>
      </span>
    </div>
  )
}
