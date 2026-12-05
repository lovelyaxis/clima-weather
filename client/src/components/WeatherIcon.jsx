import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudMoon,
  CloudRain,
  CloudSun,
  Moon,
  Snowflake,
  Sun,
} from 'lucide-react'

const ICONS = {
  sun: Sun,
  moon: Moon,
  'cloud-sun': CloudSun,
  'cloud-moon': CloudMoon,
  cloud: Cloud,
  fog: CloudFog,
  drizzle: CloudDrizzle,
  rain: CloudRain,
  'heavy-rain': CloudRain,
  snow: Snowflake,
  storm: CloudLightning,
}

const TONES = {
  clear: 'from-amber-300 via-orange-400 to-coral-500 text-white shadow-orange-500/20',
  partly: 'from-sky-300 via-sky-400 to-indigo-500 text-white shadow-sky-500/20',
  cloudy: 'from-slate-300 via-slate-400 to-slate-600 text-white shadow-slate-500/20',
  fog: 'from-slate-200 via-slate-300 to-slate-500 text-slate-700 shadow-slate-400/20',
  drizzle: 'from-sky-300 via-sky-500 to-sky-700 text-white shadow-sky-500/20',
  rain: 'from-sky-400 via-sky-600 to-blue-800 text-white shadow-blue-600/20',
  'heavy-rain': 'from-blue-500 via-blue-700 to-indigo-900 text-white shadow-blue-700/25',
  snow: 'from-sky-100 via-slate-200 to-slate-300 text-sky-800 shadow-slate-300/20',
  storm: 'from-indigo-500 via-indigo-700 to-ink-950 text-white shadow-indigo-700/30',
  unknown: 'from-slate-300 to-slate-500 text-white',
}

const SIZES = {
  sm: 'h-9 w-9 rounded-xl',
  md: 'h-12 w-12 rounded-2xl',
  lg: 'h-16 w-16 rounded-2xl',
  xl: 'h-24 w-24 rounded-[2rem] sm:h-28 sm:w-28',
}

const ICON_SIZES = {
  sm: 'h-4 w-4',
  md: 'h-6 w-6',
  lg: 'h-8 w-8',
  xl: 'h-12 w-12 sm:h-14 sm:w-14',
}

export default function WeatherIcon({
  condition,
  isDay = true,
  size = 'md',
  className = '',
}) {
  const group = condition?.group ?? 'cloudy'
  let iconKey = condition?.icon ?? 'cloud'

  if (!isDay && group === 'clear') iconKey = 'moon'
  if (!isDay && group === 'partly') iconKey = 'cloud-moon'

  const Icon = ICONS[iconKey] ?? Cloud
  const tone = TONES[group] ?? TONES.unknown

  return (
    <span
      className={`relative grid shrink-0 place-items-center overflow-hidden bg-gradient-to-br shadow-lg ring-1 ring-white/25 ${tone} ${SIZES[size]} ${className}`}
      aria-hidden="true"
    >
      <span className="absolute -right-4 -top-4 h-12 w-12 rounded-full bg-white/20 blur-md" />
      <Icon className={`relative ${ICON_SIZES[size]}`} />
    </span>
  )
}
