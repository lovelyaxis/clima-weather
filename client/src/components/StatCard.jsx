import Card from './Card.jsx'

export default function StatCard({ label, value, caption }) {
  return (
    <Card className="p-6 sm:p-7">
      <p className="text-[12px] font-medium text-ink-500 dark:text-ink-300">{label}</p>
      <p className="mt-3 text-4xl font-semibold tracking-[-0.03em] text-ink-950 sm:text-5xl dark:text-white">
        {value}
      </p>
      {caption ? (
        <p className="mt-2 text-[13px] leading-5 text-ink-500 dark:text-ink-300">
          {caption}
        </p>
      ) : null}
    </Card>
  )
}
