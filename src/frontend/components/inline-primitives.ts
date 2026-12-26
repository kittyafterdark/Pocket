import { avatarColor, outgoingSurface } from './ui.js'
import { pocketIcon, type PocketIconName } from './pocket-icons.js'
import { buildVoicePill } from './voice-pill.js'
import { launcherIcon } from './launcher-icons.js'
import type { ActivityRenderOptions } from '../activity.js'
import type { PocketActivity, PocketActivityBatchMessage, PocketRoute } from '../../types.js'

const TRACK_HEIGHTS = [30, 55, 85, 65, 95, 48, 76, 90, 52, 70, 42, 60] as const

export function el<K extends keyof HTMLElementTagNameMap>(tag: K, className = '', text = ''): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag)
  if (className) node.className = className
  if (text) node.textContent = text
  return node
}

export function portrait(name: string, className: string, url?: string, color?: string): HTMLSpanElement {
  const avatar = el('span', className, name.trim().slice(0, 1).toUpperCase() || '?')
  avatar.setAttribute('aria-hidden', 'true')
  avatar.style.setProperty('--av-color', color || avatarColor(name))
  if (url) {
    const image = document.createElement('img')
    const initial = avatar.textContent
    image.addEventListener('error', () => { avatar.textContent = initial }, { once: true })
    image.src = url
    image.alt = ''
    avatar.replaceChildren(image)
  }
  return avatar
}

export function appTile(app: 'phone' | 'messages', iconName: PocketIconName = app === 'phone' ? 'phone' : 'message'): HTMLSpanElement {
  const tile = el('span', 'pk-app-tile')
  tile.dataset.app = app
  tile.append(pocketIcon(iconName))
  return tile
}

export function equalizerBars(): HTMLSpanElement {
  const eq = el('span', 'pk-eq')
  eq.setAttribute('aria-hidden', 'true')
  for (let i = 0; i < 5; i++) eq.append(document.createElement('i'))
  return eq
}

export function waveformTrack(quiet = false): HTMLSpanElement {
  const track = el('span', 'pk-standby-track')
  track.setAttribute('aria-hidden', 'true')
  for (const height of TRACK_HEIGHTS) {
    const bar = document.createElement('i')
    bar.style.height = `${quiet ? 28 : height}%`
    track.append(bar)
  }
  return track
}

export function applyFrameTokens(frame: HTMLElement, options: ActivityRenderOptions): void {
  frame.dataset.theme = options.theme || 'midnight'
  frame.dataset.reducedMotion = String(Boolean(options.reducedMotion))
  const style = frame.style
  if (options.accent) {
    style.setProperty('--pocket-inline-accent', options.accent)
    style.setProperty('--pk-outgoing', outgoingSurface(options.accent))
  }
  if (options.bezel) style.setProperty('--lp-bezel', options.bezel)
  if (options.background) style.setProperty('--pocket-inline-bg', options.background)
  if (options.backgroundSize) style.setProperty('--pk-wall-size', options.backgroundSize)
  if (options.backgroundPosition) style.setProperty('--pk-wall-position', options.backgroundPosition)
  if (options.baseColor) style.setProperty('--pk-screen-bg', options.baseColor)
  if (options.textColor) style.setProperty('--pk-screen-text', options.textColor)
  if (options.surfaceColor) style.setProperty('--pk-surface-solid', options.surfaceColor)
  if (options.iconBackground) style.setProperty('--pk-icon-bg', options.iconBackground)
  if (options.iconForeground) style.setProperty('--pk-icon-fg', options.iconForeground)
  if (options.uiScale != null) style.setProperty('--pocket-ui-scale', String(options.uiScale))
  if (options.bubblePadding != null) style.setProperty('--lp-bubble-padding', `${options.bubblePadding}px`)
  if (options.bubbleRadius != null) style.setProperty('--lp-bubble-radius', `${options.bubbleRadius}px`)
}

export function action(className: string, label: string, run: () => void): HTMLButtonElement {
  const button = el('button', className)
  button.type = 'button'
  button.setAttribute('aria-label', label)
  button.addEventListener('click', run)
  return button
}

export function inlineTile(app: 'messages' | 'notes' | 'appstore'): HTMLElement {
  const tile = launcherIcon(app)
  tile.className = 'pk-inline-tile'
  tile.dataset.app = app
  return tile
}

export function readingApp(activity: PocketActivity): 'notes' | 'appstore' | undefined {
  const app = activity.route.app
  if (activity.kind === 'tracker-change') return
  if (app === 'notes' || app === 'appstore') return app
}

/** Only show the matching, projected note. Store activities carry no listing id. */
export function readingCopy(activity: PocketActivity, options: ActivityRenderOptions, full: boolean): HTMLElement {
  const copy = el('span', 'pk-reading-copy')
  const note = activity.route.app === 'notes' && options.note?.pinned && options.note.id === activity.route.noteId ? options.note : undefined
  copy.append(el('strong', '', note?.title || activity.title))
  if (note) copy.append(el('span', 'pk-note-meta', `Pinned · ${note.author}`))
  const text = note ? (full ? note.body : note.body.trimStart().split('\n', 1)[0]) || 'Empty note' : activity.summary
  if (text) copy.append(el('span', 'pk-reading-text', text))
  return copy
}

export function messageRow(
  item: Omit<PocketActivityBatchMessage, 'messageId'> & { messageId?: string },
  previous: PocketActivityBatchMessage | undefined,
  route: PocketRoute,
  openRoute: (route: PocketRoute) => void,
  options: ActivityRenderOptions,
  full: boolean,
): HTMLElement {
  const sent = item.direction === 'sent'
  const voice = item.format === 'voice'
  const row = el('div', full ? 'pocket-phone-message pk-msg-row' : 'pocket-inline-transcript-row pk-msg-row')
  row.dataset.direction = item.direction
  const key = item.senderActorId || item.senderName
  const continuation = previous?.direction === item.direction && (previous.senderActorId || previous.senderName) === key
  row.dataset.continuation = String(continuation)
  const col = el('div', full ? 'pocket-phone-message-content pk-msg-col' : 'pocket-inline-transcript-content pk-msg-col')
  if (!sent) {
    const hue = avatarColor(key)
    row.append(portrait(item.senderName, full ? 'pocket-phone-avatar' : 'pocket-inline-avatar', options.avatars?.[item.senderActorId || ''], hue))
    if (!continuation) col.append(el('strong', full ? 'pocket-phone-sender pk-msg-sender' : 'pocket-inline-transcript-sender pk-msg-sender', item.senderName))
  }
  const open = () => openRoute(item.messageId && route.app === 'messages' ? { ...route, messageId: item.messageId } : route)
  const classes = full ? 'pocket-phone-bubble pk-bubble' : 'pocket-inline-transcript-bubble pocket-inline-chat-bubble pk-bubble'
  if (voice) {
    const bubble = el('div', `${classes} is-voice`)
    bubble.append(renderInlineVoiceNode(item, options.renderInlineVoice))
    const link = action('pk-voice-route', `Open voice message from ${item.senderName} in Messages`, open)
    link.append(pocketIcon('arrow'))
    bubble.append(link)
    col.append(bubble)
  } else {
    const bubble = action(classes, `Open message from ${item.senderName}: ${item.text}`, open)
    bubble.textContent = item.text
    col.append(bubble)
  }
  row.append(col)
  return row
}

export function formatCallDuration(durationSeconds?: number): string {
  if (typeof durationSeconds !== 'number' || !Number.isFinite(durationSeconds)) return ''
  const total = Math.max(0, Math.round(durationSeconds))
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`
}

export function renderInlineVoiceNode(
  message: { text: string; senderName: string; senderActorId?: string },
  renderInlineVoice?: (message: { text: string; senderName: string; senderActorId?: string }) => HTMLElement,
): HTMLElement {
  if (renderInlineVoice) return renderInlineVoice(message)
  const pill = buildVoicePill({
    text: message.text,
    senderName: message.senderName,
    variant: 'inline',
    expanded: true,
  })
  // Static fixture / controller-free render: playback is unavailable until mounted inside Pocket.
  pill.playButton.disabled = true
  pill.statusEl.textContent = 'Speech playback unavailable.'
  return pill.root
}
