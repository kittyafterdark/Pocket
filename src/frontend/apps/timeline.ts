import type { CalendarEvent, PhoneState } from '../../types.js'
import { clockLabel } from '../../domain/clock-label.js'
import { pocketIcon } from '../components/pocket-icons.js'
import { button, dateTimeLocal, el, formatDate, formatTime } from '../shared.js'

export function timelineClock(state: PhoneState, session: boolean, update: (iso: string) => void): HTMLElement {
  const clock = el('details', 'lp-timeline-clock')
  const summary = el('summary')
  const date = new Date(state.roleplayNow)
  const stamp = el('span', 'lp-timeline-stamp')
  stamp.append(date.toLocaleDateString(undefined, { month: 'short' }), el('strong', '', String(date.getDate())))
  const source = state.roleplayClockSource
  const reading = source === 'narrative' && state.roleplayClockPrecision !== 'exact'
    ? clockLabel(state.roleplayClockLabel) || 'Story time' : formatTime(date)
  const text = el('span', 'lp-timeline-now')
  const open = state.events.reduce((count, event) => count + Number(!event.completed), 0)
  text.append(el('strong', '', date.toLocaleDateString(undefined, { weekday: 'long' })),
    el('span', '', `${session ? 'Session' : 'Story'} clock · ${reading}`),
    el('small', '', `${open} open ${open === 1 ? 'beat' : 'beats'} · ${state.events.length - open} resolved`))
  summary.append(stamp, text, pocketIcon('back'))
  const form = el('form', 'lp-clock-fields')
  const field = el('input', 'lp-input')
  field.type = 'datetime-local'
  field.value = dateTimeLocal(state.roleplayNow)
  field.required = true
  field.setAttribute('aria-label', session ? 'Session time' : 'Roleplay time')
  const save = button(session ? 'Set session time' : 'Set roleplay now', 'lp-timeline-link')
  save.type = 'submit'
  form.onsubmit = event => {
    event.preventDefault()
    const parsed = new Date(field.value)
    if (Number.isFinite(parsed.getTime())) update(parsed.toISOString())
  }
  const origin = source === 'manual' ? 'Manual' : source === 'narrative' ? 'Narrative' : 'Legacy / fallback'
  const precision = state.roleplayClockPrecision !== 'unknown' ? state.roleplayClockPrecision : ''
  const info = [origin, precision, state.roleplayClockLabel].filter(Boolean).join(' · ')
  form.append(field, el('p', '', info), save)
  clock.append(summary, form)
  return clock
}

function eventTime(event: CalendarEvent): string {
  // The backend uses the ISO start as the fallback label even on unscheduled beats.
  if (event.whenText && event.whenText !== event.start) return event.whenText
  if (event.whenKind === 'unscheduled') return 'Unscheduled'
  if (event.whenKind === 'relative') return 'Relative to story'
  return event.whenKind === 'approximate' ? `Around ${formatDate(event.start, true)}` : formatDate(event.start, true)
}

export function timelineAgenda(events: CalendarEvent[], session: boolean, open: (id: string) => void): HTMLElement {
  const agenda = el('div', 'lp-timeline')
  for (const resolved of [false, true]) {
    const group = events.filter(event => Boolean(event.completed) === resolved)
    if (!group.length) continue
    const direction = resolved ? -1 : 1
    group.sort((a, b) => direction * (Date.parse(a.start) - Date.parse(b.start)))
    const section = el('section', 'lp-timeline-section')
    section.append(el('h2', '', resolved ? 'Resolved' : session ? 'In this session' : 'In the story'))
    const list = el('ol')
    for (const event of group) {
      const row = el('li', 'lp-event')
      row.dataset.completed = String(resolved)
      if (event.color) row.style.setProperty('--event-color', event.color)
      const dot = el('span', 'lp-event-dot')
      if (resolved) dot.append(pocketIcon('check'))
      const card = button('', 'lp-event-card')
      const when = el('span', 'lp-event-when')
      when.append(pocketIcon('clock'), eventTime(event))
      card.append(when, el('strong', '', event.title))
      if (event.description) card.append(el('span', 'lp-event-description', event.description))
      const meta = el('span', 'lp-event-meta')
      if (event.lane) meta.append(el('span', 'lp-event-lane', event.lane))
      if (event.participantNames?.length) {
        const people = el('span', 'lp-event-guests')
        people.append(pocketIcon('people'), el('span', '', event.participantNames.join(', ')))
        meta.append(people)
      }
      if (resolved) meta.append(el('span', 'lp-visually-hidden', 'Completed'))
      if (meta.childElementCount) card.append(meta)
      card.onclick = () => open(event.id)
      row.append(dot, card)
      list.append(row)
    }
    section.append(list)
    agenda.append(section)
  }
  return agenda
}
