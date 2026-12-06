export default function EmptyState({ icon: Icon, title, description, action, className = '' }) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-[22px] bg-surface px-6 py-20 text-center dark:bg-surface-dark ${className}`}
    >
      {Icon ? (
        <Icon
          className="mb-5 h-7 w-7 text-ink-500 dark:text-ink-300"
          strokeWidth={1.5}
          aria-hidden="true"
        />
      ) : null}
      <h2 className="text-xl font-semibold text-ink-950 dark:text-white">{title}</h2>
      {description ? (
        <p className="mt-2 max-w-md text-[15px] leading-6 text-ink-500 dark:text-ink-300">
          {description}
        </p>
      ) : null}
      {action ? <div className="mt-7">{action}</div> : null}
    </div>
  )
}
