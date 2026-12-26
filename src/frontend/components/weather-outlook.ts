import type { RoleplayWeather } from '../../types.js'
import { usableWeatherOutlook } from '../../domain/app-review.js'
import { el } from '../shared.js'

export type WeatherConditionKind = 'clear' | 'partly' | 'cloud' | 'rain' | 'storm' | 'snow' | 'fog' | 'wind'

export function weatherConditionKind(condition: string): WeatherConditionKind {
  if (/storm|thunder|lightning/i.test(condition)) return 'storm'
  if (/snow|sleet|blizzard|flurr/i.test(condition)) return 'snow'
  if (/rain|shower|drizzle/i.test(condition)) return 'rain'
  if (/fog|mist|haze|smoke/i.test(condition)) return 'fog'
  if (/wind|breez|gust/i.test(condition)) return 'wind'
  if (/partly|mostly\s+sunny|sun.*cloud|cloud.*sun/i.test(condition)) return 'partly'
  if (/cloud|overcast/i.test(condition)) return 'cloud'
  return 'clear'
}

const cloud = `<path fill="currentColor" d="M17 41a12 12 0 0 1-1-24A16 16 0 0 1 47 19a11 11 0 1 1 1 22Z"/>
  <path fill="#6894c6" opacity=".16" d="M5 29q4 8 13 7h29q9 0 12-8a11 11 0 0 1-11 13H17A12 12 0 0 1 5 29Z"/>`
const sun = `<circle fill="#ffb330" cx="32" cy="32" r="18"/><circle fill="#ffdf65" cx="32" cy="29" r="16"/>
  <path stroke="#ffd453" stroke-width="5" d="M32 4v4m0 48v4M4 32h4m48 0h4M12 12l3 3m34 34 3 3M12 52l3-3m34-34 3-3"/>`

function glyphMarkup(kind: WeatherConditionKind): string {
  switch (kind) {
    case 'clear': return sun
    case 'partly': return `<g transform="scale(.75)">${sun}</g><g transform="translate(10 20) scale(.9)">${cloud}</g>`
    case 'cloud': return `<g transform="translate(13 4) scale(.82)" opacity=".56">${cloud}</g><g transform="translate(0 17) scale(.9)">${cloud}</g>`
    case 'rain': return `${cloud}<path stroke="#53c4ff" stroke-width="5" d="m20 47-3 7m16-7-5 12m18-12-3 7"/>`
    case 'storm': return `${cloud}<path fill="#ffce46" d="M33 30h12L33 43h9L22 63l6-16h-9Z"/>`
    case 'snow': return `${cloud}<path stroke="currentColor" stroke-width="3" d="M20 46v14m-6-10 12 6m0-6-12 6m30-10v14m-6-10 12 6m0-6-12 6"/>`
    case 'fog': return `<g transform="translate(4 0) scale(.87)">${cloud}</g><path stroke="currentColor" stroke-width="5" d="M7 44h50M17 54h30"/>`
    case 'wind': return '<path stroke="currentColor" stroke-width="6" d="M10 22h19a8 8 0 1 0-8-9M5 33h44a9 9 0 1 0-9-10M12 44h21a7 7 0 1 1-7 8"/>'
  }
}

export function weatherGlyph(condition: string): HTMLElement {
  const kind = weatherConditionKind(condition)
  const node = el('span', 'lp-weather-glyph')
  node.dataset.weatherKind = kind
  node.setAttribute('aria-hidden', 'true')
  node.innerHTML = `<svg viewBox="0 0 64 64" fill="none" stroke-linecap="round">${glyphMarkup(kind)}</svg>`
  return node
}

export function weatherOutlook(weather: RoleplayWeather, now: string, offset = 0): HTMLElement {
  const panel = el('section', 'lp-weather-week')
  panel.setAttribute('aria-label', 'Seven-day story forecast')
  const head = el('header', 'lp-weather-week-head')
  head.append(el('h3', '', '7-day forecast'), el('span', '', `°${weather.unit}`))
  panel.append(head)
  const outlook = usableWeatherOutlook(weather, now, offset)
  if (!outlook) {
    const empty = el('div', 'lp-weather-empty')
    empty.append(weatherGlyph(weather.condition), el('span', '', weather.outlook ? 'The story date, location or unit changed. Refresh the outlook for this scene.' : 'Build a seven-day outlook from this scene’s weather.'))
    panel.append(empty)
    return panel
  }
  const min = Math.min(...outlook.days.map(day => day.low))
  const max = Math.max(...outlook.days.map(day => day.high))
  const position = (value: number) => max === min ? 50 : (value - min) / (max - min) * 100
  for (const [i, day] of outlook.days.entries()) {
    const row = el('details', 'lp-weather-day')
    row.dataset.condition = weatherConditionKind(day.condition)
    if (i === 0) row.dataset.today = 'true'
    const summary = el('summary', 'lp-weather-summary')
    const date = new Date(day.date + 'T12:00:00Z')
    const name = i === 0 ? 'Today' : date.toLocaleDateString(undefined, { weekday: 'short', timeZone: 'UTC' })
    const range = el('span', 'lp-weather-day-range'), rail = el('span', 'lp-weather-range-rail'), fill = el('span')
    range.setAttribute('aria-label', `Low ${day.low} degrees, high ${day.high} degrees`)
    const left = position(day.low), right = position(day.high)
    fill.style.left = `${left}%`
    fill.style.right = `${100 - right}%`
    // Sample the same cool-to-warm spectrum across the entire week.
    fill.style.background = `linear-gradient(90deg,hsl(${206 - left * 1.76} 85% 63%),hsl(${206 - right * 1.76} 90% 62%))`
    rail.append(fill)
    if (i === 0 && weather.temperature >= day.low && weather.temperature <= day.high) {
      const marker = el('span', 'lp-weather-now')
      marker.style.left = `${position(weather.temperature)}%`
      rail.append(marker)
    }
    range.append(el('span', 'lp-weather-low', `${day.low}°`), rail, el('strong', '', `${day.high}°`))
    summary.append(el('strong', 'lp-weather-day-name', name), weatherGlyph(day.condition), range)
    summary.setAttribute('aria-label', `${name}, ${day.condition}. ${range.getAttribute('aria-label')}`)
    summary.title = day.condition
    const copy = el('div', 'lp-weather-day-copy')
    copy.append(el('strong', '', day.condition))
    if (day.details) copy.append(el('p', '', day.details))
    row.append(summary, copy)
    panel.append(row)
  }
  return panel
}
