import type { RoleplayWeather } from '../../types.js'
import { el } from '../shared.js'
import { weatherConditionKind, weatherGlyph } from './weather-outlook.js'

export function launcherWeatherWidget(weather: RoleplayWeather, variant: 'card' | 'stripe' = 'card'): HTMLElement {
  const card = el('div', 'lp-launcher-weather-card lp-weather-sky')
  card.dataset.variant = variant
  card.dataset.condition = weatherConditionKind(weather.condition)
  const temperature = el('strong', 'lp-launcher-weather-temp', `${weather.temperature}°`)
  temperature.append(el('small', '', weather.unit))
  const digits = String(weather.temperature).length
  if (digits > 2) temperature.style.fontSize = `min(30px,${100 / (digits + 2)}cqw)`
  const range = [Number.isFinite(weather.high) ? `H:${weather.high}°` : '', Number.isFinite(weather.low) ? `L:${weather.low}°` : ''].filter(Boolean)
  card.append(el('h3', '', weather.location || 'Weather'), temperature, weatherGlyph(weather.condition), el('span', 'lp-launcher-weather-condition', weather.condition))
  if (range.length) card.append(el('span', 'lp-launcher-weather-range', range.join('  ')))
  card.title = [weather.location, temperature.textContent, weather.condition, ...range].filter(Boolean).join(' · ')
  return card
}
