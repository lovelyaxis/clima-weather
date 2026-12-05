const MONTHS = [
  'jan',
  'fev',
  'mar',
  'abr',
  'mai',
  'jun',
  'jul',
  'ago',
  'set',
  'out',
  'nov',
  'dez',
]
const MS_PER_DAY = 24 * 60 * 60 * 1000

function parseDateOnly(value) {
  return new Date(`${value}T12:00:00`)
}

export function formatDateTime(value) {
  if (!value) return '—'

  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value))
}

export function formatLongDate(value = new Date()) {
  const formatted = new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(value)

  return formatted.charAt(0).toUpperCase() + formatted.slice(1)
}

export function formatDate(value) {
  if (!value) return '—'
  const date = parseDateOnly(value)
  return `${String(date.getDate()).padStart(2, '0')} ${MONTHS[date.getMonth()]}`
}

export function formatDayLabel(value) {
  if (!value) return '—'

  const date = parseDateOnly(value)
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12)
  const difference = Math.round((date - today) / MS_PER_DAY)

  if (difference === 0) return 'Hoje'
  if (difference === 1) return 'Amanhã'
  if (difference === -1) return 'Ontem'

  return new Intl.DateTimeFormat('pt-BR', { weekday: 'short' })
    .format(date)
    .replace('.', '')
}

export function formatHour(value) {
  if (!value) return '—'
  return value.slice(11, 16)
}

export function formatHourTick(value) {
  if (!value) return '—'
  const hour = value.slice(11, 16)
  if (hour === '00:00') {
    return `00:00 ${formatDate(value.slice(0, 10))}`
  }
  return hour
}

export function formatUpdatedAt(value) {
  if (!value) return '—'

  return new Intl.DateTimeFormat('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(value))
}

export function formatDecimal(value, digits = 1) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return '—'
  }

  return Number(value).toFixed(digits).replace('.', ',')
}

export function getInitials(name = '') {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
}

export function getFirstName(name = '') {
  return name.trim().split(/\s+/)[0] ?? ''
}

export function pluralize(count, singular, plural) {
  return `${count} ${count === 1 ? singular : plural}`
}

export function formatNumber(value) {
  return new Intl.NumberFormat('pt-BR').format(value)
}
