export default function PageHeader({ eyebrow, title, description, actions }) {
  return (
    <header className="page-header-enter flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0 max-w-3xl">
        {eyebrow ? <p className="eyebrow mb-3">{eyebrow}</p> : null}
        <h1 className="page-heading">{title}</h1>
        {description ? <p className="muted-text mt-4 max-w-2xl">{description}</p> : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-3">{actions}</div> : null}
    </header>
  )
}
