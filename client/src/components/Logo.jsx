import { Waves } from 'lucide-react'

export default function Logo({ inverted = false, className = '' }) {
  return (
    <div className={`flex items-center gap-3 ${className}`} aria-label="Litoral Norte Weather">
      <span className="relative grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-2xl bg-gradient-to-br from-brand-400 via-brand-500 to-brand-700 shadow-lg shadow-brand-900/20 ring-1 ring-white/20">
        <Waves className="h-5 w-5 text-white" aria-hidden="true" />
        <span
          className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-amber-300 shadow-sm"
          aria-hidden="true"
        />
      </span>
      <span
        className={`text-[1.05rem] font-extrabold tracking-tight ${inverted ? 'text-white' : 'text-ink-950 dark:text-white'}`}
      >
        Litoral
        <span className={inverted ? 'text-brand-300' : 'text-brand-600 dark:text-brand-400'}>
          {' '}
          Norte
        </span>
        <span
          className={`ml-1 align-middle text-[9px] font-bold uppercase tracking-[0.18em] ${
            inverted ? 'text-slate-400' : 'text-slate-400 dark:text-slate-500'
          }`}
        >
          weather
        </span>
      </span>
    </div>
  )
}
