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

const SIZES = {
  sm: 'h-8 w-8',
  md: 'h-11 w-11',
  lg: 'h-14 w-14',
  xl: 'h-20 w-20 sm:h-24 sm:w-24',
}

const ICON_SIZES = {
  sm: 'h-4 w-4',
  md: 'h-5 w-5',
  lg: 'h-7 w-7',
  xl: 'h-10 w-10 sm:h-11 sm:w-11',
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

  return (
    <span
      className={`grid shrink-0 place-items-center rounded-full bg-white/75 text-ink-700 dark:bg-white/[0.08] dark:text-ink-100 ${SIZES[size]} ${className}`}
      aria-hidden="true"
    >
      <Icon className={ICON_SIZES[size]} strokeWidth={1.6} />
    </span>
  )
}
