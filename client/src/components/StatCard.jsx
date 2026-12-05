import Card from './Card.jsx'

const TONES = {
  brand:
    'bg-brand-50 text-brand-700 ring-brand-200/70 dark:bg-brand-400/10 dark:text-brand-300 dark:ring-brand-400/20',
  sky: 'bg-sky-50 text-sky-700 ring-sky-200/70 dark:bg-sky-400/10 dark:text-sky-300 dark:ring-sky-400/20',
  emerald:
    'bg-emerald-50 text-emerald-700 ring-emerald-200/70 dark:bg-emerald-400/10 dark:text-emerald-300 dark:ring-emerald-400/20',
  coral:
    'bg-coral-50 text-coral-700 ring-coral-200/70 dark:bg-coral-400/10 dark:text-coral-300 dark:ring-coral-400/20',
  amber:
    'bg-amber-50 text-amber-700 ring-amber-200/70 dark:bg-amber-400/10 dark:text-amber-300 dark:ring-amber-400/20',
}

export default function StatCard({
  label,
  value,
  caption,
  icon: Icon,
  tone = 'brand',
}) {
  return (
    <Card className="p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-bold uppercase tracking-[0.1em] text-slate-400 dark:text-slate-500">
          {label}
        </p>
        <span
          className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ring-1 ${TONES[tone] ?? TONES.brand}`}
        >
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
      </div>
      <p className="mt-5 text-3xl font-extrabold tracking-tight text-ink-950 dark:text-white">
        {value}
      </p>
      {caption ? (
        <p className="mt-1.5 text-xs leading-5 text-slate-500 dark:text-slate-400">
          {caption}
        </p>
      ) : null}
    </Card>
  )
}
