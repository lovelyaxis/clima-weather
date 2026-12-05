const WEATHER_CODES = new Map([
  [0, { label: 'Céu limpo', group: 'clear', icon: 'sun' }],
  [1, { label: 'Predomínio de sol', group: 'clear', icon: 'sun' }],
  [2, { label: 'Parcialmente nublado', group: 'partly', icon: 'cloud-sun' }],
  [3, { label: 'Nublado', group: 'cloudy', icon: 'cloud' }],
  [45, { label: 'Neblina', group: 'fog', icon: 'fog' }],
  [48, { label: 'Neblina com geada', group: 'fog', icon: 'fog' }],
  [51, { label: 'Garoa fraca', group: 'drizzle', icon: 'drizzle' }],
  [53, { label: 'Garoa moderada', group: 'drizzle', icon: 'drizzle' }],
  [55, { label: 'Garoa forte', group: 'drizzle', icon: 'drizzle' }],
  [56, { label: 'Garoa congelante fraca', group: 'drizzle', icon: 'drizzle' }],
  [57, { label: 'Garoa congelante forte', group: 'drizzle', icon: 'drizzle' }],
  [61, { label: 'Chuva fraca', group: 'rain', icon: 'rain' }],
  [63, { label: 'Chuva moderada', group: 'rain', icon: 'rain' }],
  [65, { label: 'Chuva forte', group: 'heavy-rain', icon: 'rain' }],
  [66, { label: 'Chuva congelante fraca', group: 'rain', icon: 'rain' }],
  [67, { label: 'Chuva congelante forte', group: 'heavy-rain', icon: 'rain' }],
  [71, { label: 'Neve fraca', group: 'snow', icon: 'snow' }],
  [73, { label: 'Neve moderada', group: 'snow', icon: 'snow' }],
  [75, { label: 'Neve forte', group: 'snow', icon: 'snow' }],
  [77, { label: 'Grãos de neve', group: 'snow', icon: 'snow' }],
  [80, { label: 'Pancadas fracas', group: 'rain', icon: 'rain' }],
  [81, { label: 'Pancadas moderadas', group: 'rain', icon: 'rain' }],
  [82, { label: 'Pancadas fortes', group: 'heavy-rain', icon: 'rain' }],
  [85, { label: 'Pancadas de neve fracas', group: 'snow', icon: 'snow' }],
  [86, { label: 'Pancadas de neve fortes', group: 'snow', icon: 'snow' }],
  [95, { label: 'Tempestade', group: 'storm', icon: 'storm' }],
  [96, { label: 'Tempestade com granizo', group: 'storm', icon: 'storm' }],
  [99, { label: 'Tempestade forte com granizo', group: 'storm', icon: 'storm' }],
])

const COMPASS = ['N', 'NE', 'L', 'SE', 'S', 'SO', 'O', 'NO']

const SEA_STATES = [
  { max: 0.5, label: 'Calmo', level: 'calm' },
  { max: 1, label: 'Ligeiro', level: 'light' },
  { max: 1.8, label: 'Moderado', level: 'moderate' },
  { max: 2.5, label: 'Agitado', level: 'rough' },
  { max: Infinity, label: 'Muito agitado', level: 'very-rough' },
]

export function round(value, digits = 1) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return null
  const factor = 10 ** digits
  return Math.round(Number(value) * factor) / factor
}

export function describeWeatherCode(code) {
  const numeric = Number(code)
  const condition = WEATHER_CODES.get(numeric)

  if (condition) {
    return { code: numeric, ...condition }
  }

  return {
    code: Number.isFinite(numeric) ? numeric : null,
    label: 'Condição não identificada',
    group: 'cloudy',
    icon: 'cloud',
  }
}

export function describeWindDirection(degrees) {
  if (degrees === null || degrees === undefined || Number.isNaN(Number(degrees))) {
    return null
  }

  const normalized = ((Number(degrees) % 360) + 360) % 360
  const index = Math.round(normalized / 45) % 8

  return { degrees: Math.round(normalized), label: COMPASS[index] }
}

export function describeSeaState(waveHeight) {
  if (waveHeight === null || waveHeight === undefined) {
    return { label: 'Sem dados', level: 'unknown' }
  }

  const state = SEA_STATES.find((entry) => Number(waveHeight) < entry.max)
  return { label: state.label, level: state.level }
}

function rating(level, description) {
  const labels = {
    good: 'Boa',
    moderate: 'Moderada',
    poor: 'Ruim',
    unknown: 'Sem dados',
  }

  return { level, label: labels[level], description }
}

const UNKNOWN_RATINGS = {
  swim: rating('unknown', 'Não há dados de mar suficientes para avaliar o banho.'),
  surf: rating('unknown', 'Não há dados de mar suficientes para avaliar o surf.'),
  boat: rating('unknown', 'Não há dados de mar suficientes para avaliar o passeio de barco.'),
}

export function buildSeaRatings({ waveHeight, wavePeriod, windSpeed } = {}) {
  const wave = Number(waveHeight)
  const period = Number(wavePeriod)
  const wind = windSpeed === null || windSpeed === undefined ? null : Number(windSpeed)

  if (!Number.isFinite(wave)) return UNKNOWN_RATINGS

  const effectiveWind = Number.isFinite(wind) ? wind : 0
  const effectivePeriod = Number.isFinite(period) ? period : 0

  let swim
  if (wave <= 1 && effectiveWind <= 20) {
    swim = rating('good', 'Mar calmo e vento fraco, boas condições para banho.')
  } else if (wave <= 1.5 && effectiveWind <= 30) {
    swim = rating('moderate', 'Mar um pouco mexido; atenção redobrada com crianças.')
  } else {
    swim = rating('poor', 'Ondas ou vento acima do confortável para banho.')
  }

  let surf
  if (wave >= 0.6 && wave <= 2.5 && effectivePeriod >= 6 && effectiveWind <= 35) {
    surf = rating('good', 'Altura, período e vento favoráveis para surfar.')
  } else if (wave >= 0.4 && wave <= 3.2 && effectiveWind <= 45) {
    surf = rating('moderate', 'Dá para surfar, mas as condições não estão ideais.')
  } else {
    surf = rating('poor', 'Ondas pequenas demais, grandes demais ou vento forte.')
  }

  let boat
  if (wave <= 0.8 && effectiveWind <= 18) {
    boat = rating('good', 'Mar calmo e vento baixo, boas condições para navegar.')
  } else if (wave <= 1.3 && effectiveWind <= 28) {
    boat = rating('moderate', 'Navegação possível, mas com mar ou vento moderados.')
  } else {
    boat = rating('poor', 'Mar agitado ou vento forte para passeios de barco.')
  }

  return { swim, surf, boat }
}

export function maxOf(values) {
  const valid = values.filter((value) => Number.isFinite(Number(value))).map(Number)
  return valid.length > 0 ? Math.max(...valid) : null
}
