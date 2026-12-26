import type { PhoneNote, PhoneTheme, PocketActivity, PocketRoute } from '../types.js'
import type { SpindleFrontendContext } from 'lumiverse-spindle-types'
import { activityClock } from '../domain/activity-clock.js'
import { callSummary } from '../domain/phone-events.js'
import { buildPhoneScreen } from './phone-screen.js'
import { isolatedActivity } from './components/activity-shadow.js'
import { refreshActivityConnectors } from './components/activity-connectors.js'
import { avatarColor } from './components/ui.js'
import { pocketIcon } from './components/pocket-icons.js'
import {
  action,
  inlineTile,
  messageRow,
  readingApp,
  readingCopy,
  applyFrameTokens,
  appTile,
  el,
  formatCallDuration,
  portrait,
  renderInlineVoiceNode,
  waveformTrack,
} from './components/inline-primitives.js'

export interface ActivityRenderOptions {
  includeReceipt?: boolean
  includeArtifact?: boolean
  appearance?: 'cards' | 'phone'
  theme?: PhoneTheme
  clock?: ReturnType<typeof import('../domain/activity-clock.js').activityClock>
  accent?: string
  bezel?: string
  baseColor?: string
  bubbleRadius?: number
  bubblePadding?: number
  uiScale?: number
  recipientAvatarUrl?: string
  iconBackground?: string
  iconForeground?: string
  note?: PhoneNote
  background?: string
  backgroundSize?: string
  backgroundPosition?: string
  avatarUrl?: string
  avatars?: Record<string, string>
  textColor?: string
  surfaceColor?: string
  reducedMotion?: boolean
  renderInlineVoice?: (message: { text: string; senderName: string; senderActorId?: string }) => HTMLElement
}

function frameArtifact(artifact: HTMLElement, activity: PocketActivity, options: ActivityRenderOptions): HTMLElement {
  const frame = el('div', 'pocket-inline-frame')
  frame.dataset.pocketUi = 'true'
  frame.dataset.appearance = options.appearance || 'cards'
  frame.dataset.kind = readingApp(activity) || activity.presentation?.kind || activity.kind
  applyFrameTokens(frame, options)
  frame.append(artifact)
  return frame
}

const ICONS: Record<PocketActivity['kind'], string> = {
  message: 'Pocket', 'tracker-change': 'Tracker', timeline: 'Timeline', note: 'Journal',
  contact: 'Contact', image: 'Photo', weather: 'Weather', system: 'Pocket', call: 'Call',
}

function presentationLabel(activity: PocketActivity): string {
  switch (activity.presentation?.kind) {
    case 'sent': return 'Sent'
    case 'received': return 'Received'
    case 'observed': return 'Observed'
    case 'referenced': return 'Referenced'
    case 'batch': return 'Chat'
    default: return ICONS[activity.kind]
  }
}

function actorLine(activity: PocketActivity): string {
  const presentation = activity.presentation
  if (!presentation) return ''
  const sender = presentation.senderName || ''
  const recipients = presentation.recipientNames?.filter(Boolean).join(', ') || ''
  if (sender && recipients) return `${sender} → ${recipients}`
  return sender || recipients || presentation.conversationTitle || ''
}

function recipientLine(activity: PocketActivity): string {
  const presentation = activity.presentation
  if (!presentation) return ''
  const recipients = presentation.recipientNames?.filter(Boolean) || []
  if (recipients.length === 1) return recipients[0]
  if (recipients.length > 1) return presentation.conversationTitle || recipients.join(', ')
  return presentation.conversationTitle || ''
}

function observedDeviceLine(activity: PocketActivity): string {
  const recipient = recipientLine(activity)
  return recipient ? `${recipient}'s phone` : 'Another phone'
}

function resolveClockText(activity: PocketActivity, options: ActivityRenderOptions): string {
  const clock = options.clock || activityClock(activity)
  if (clock.precision === 'exact' || clock.precision === 'approximate') return clock.time
  return ''
}

function sceneHeader(app: 'messages' | 'appstore' | 'notes', title: string, time: string, owner = ''): HTMLSpanElement {
  const header = el('span', 'pk-card-head')
  const name = el('strong', 'pocket-inline-transcript-title')
  if (owner) name.append(owner)
  if (app === 'messages' && owner) name.append(el('span', 'pk-sr-only', 'Messages'))
  name.append(title)
  header.append(inlineTile(app), name)
  if (time) header.append(el('span', 'pk-card-clock', time))
  header.append(pocketIcon('arrow'))
  return header
}

function buildReadingArtifact(activity: PocketActivity, openRoute: (route: PocketRoute) => void, options: ActivityRenderOptions): HTMLElement | null {
  const app = readingApp(activity)
  if (!app) return null
  const title = app === 'notes' ? 'Notes' : 'App Store'
  const card = action('pocket-inline-artifact', `Open ${activity.title} in ${title}`, () => openRoute(activity.route))
  card.dataset.kind = app
  card.append(sceneHeader(app, title, resolveClockText(activity, options)), readingCopy(activity, options, false))
  return frameArtifact(card, activity, options)
}

function buildThreadArtifact(activity: PocketActivity, openRoute: (route: PocketRoute) => void, options: ActivityRenderOptions): HTMLElement | null {
  const presentation = activity.presentation
  if (!presentation || presentation.call || (presentation.kind !== 'batch' && presentation.kind !== 'sent')) return null
  const batch = presentation.kind === 'batch'
  const visible = batch ? presentation.batchMessages || [] : []
  if (batch && !visible.length) return null
  const title = (batch ? presentation.conversationTitle : recipientLine(activity)) || activity.title || 'Messages'
  const group = el('div', batch ? 'pocket-inline-batch pocket-inline-chat-transcript' : 'pk-sent-card')
  const open = action('pk-card-open', `Open ${title} in Pocket`, () => openRoute(activity.route))
  const time = resolveClockText(activity, options)
  open.append(sceneHeader('messages', title, time))
  if (!batch) open.append(el('span', 'pk-sr-only', 'Messages'))
  const transcript = el('div', 'pocket-inline-transcript pk-thread-canvas')
  group.classList.add('pocket-inline-artifact')
  group.dataset.kind = presentation.kind
  group.append(open, transcript)
  if (!batch) {
    transcript.append(messageRow({
      senderName: presentation.senderName || 'You', senderActorId: presentation.senderActorId,
      format: presentation.format, text: activity.summary || '', direction: 'sent',
    }, undefined, activity.route, openRoute, options, false), el('span', 'pk-delivery-receipt', 'Delivered'))
  }
  for (const [index, item] of visible.entries()) {
    const row = messageRow(item, visible[index - 1], activity.route, openRoute, options, false)
    row.hidden = index >= 3
    transcript.append(row)
  }

  if (visible.length > 3) {
    const more = el('button', 'pocket-inline-transcript-more pk-thread-more-btn')
    more.type = 'button'
    more.setAttribute('aria-expanded', 'false')
    const collapsed = `Show ${visible.length - 3} more messages`
    more.textContent = collapsed
    more.addEventListener('click', () => {
      const expanded = more.getAttribute('aria-expanded') !== 'true'
      more.setAttribute('aria-expanded', String(expanded))
      more.textContent = expanded ? 'Show fewer messages' : collapsed
      for (const [index, row] of [...transcript.children].entries()) {
        ;(row as HTMLElement).hidden = !expanded && index >= 3
      }
    })
    group.append(more)
  }

  return frameArtifact(group, activity, options)
}

function buildMessageArtifact(
  activity: PocketActivity,
  openRoute: (route: PocketRoute) => void,
  options: ActivityRenderOptions,
): HTMLElement | null {
  const presentation = activity.presentation
  if (!presentation || !['sent', 'received', 'observed'].includes(presentation.kind)) return null

  const clockTime = resolveClockText(activity, options)

  if (presentation.call) {
    const call = presentation.call
    const primary = el('button', 'pocket-inline-artifact pocket-inline-call pk-call-screen')
    primary.type = 'button'
    primary.dataset.kind = presentation.kind
    primary.dataset.callStatus = call.status

    const isObserved = presentation.kind === 'observed'
    const isSent = presentation.kind === 'sent'
    const callerName = (isSent ? recipientLine(activity) : presentation.senderName) || activity.title || 'Call'
    const displayName = isSent ? `To ${callerName}` : callerName
    const durationText = formatCallDuration(call.durationSeconds)
    const ownerLine = observedDeviceLine(activity)

    const standby = el('span', 'pk-standby-card')

    const head = el('span', 'pk-standby-head')
    const headLeft = el('span', 'pk-standby-app')
    headLeft.append(appTile('phone'), el('span', '', isObserved ? `${ownerLine} · Phone` : 'Phone Audio'))

    const headRight = el('span', 'pk-call-chip')
    if (call.status === 'connected') {
      headRight.classList.add('is-live')
      headRight.textContent = clockTime || 'Live'
    } else if (call.status === 'missed') {
      headRight.classList.add('is-missed')
      headRight.append(pocketIcon('missed'), el('span', '', 'Missed'))
    } else {
      headRight.textContent = durationText || 'Ended'
    }
    head.append(headLeft, headRight)

    const body = el('span', 'pk-standby-body')
    const ring = el('span', 'pk-call-avatar-ring')
    ring.append(portrait(callerName, 'pocket-inline-avatar', isSent ? options.recipientAvatarUrl : options.avatarUrl, avatarColor(isSent ? callerName : presentation.senderActorId || callerName)))
    const info = el('span', 'pk-standby-info')
    info.append(
      el('strong', 'pocket-inline-artifact-actors pk-callkit-name', displayName),
      el('span', 'pocket-inline-artifact-copy pk-standby-sub', callSummary(call)),
    )
    body.append(ring, info, waveformTrack(call.status === 'ended'))

    const foot = el('span', 'pk-standby-foot')
    const footChips = el('span', 'pk-standby-chips')
    if (call.status === 'connected') {
      const liveChip = el('span', 'pk-call-chip is-live', 'Live audio')
      footChips.append(liveChip)
    } else if (call.status === 'missed') {
      footChips.append(el('span', 'pk-call-chip', isObserved ? ownerLine : isSent ? 'Outgoing' : 'Incoming'))
    } else {
      footChips.append(el('span', 'pk-call-chip', call.speakerphone ? 'Speaker' : 'Handset'))
    }

    const footDock = el('span', 'pk-call-hud-dock')
    if (call.status === 'connected') {
      const speakerPill = el('span', `pk-call-btn is-pill${call.speakerphone ? ' is-active' : ''}`)
      speakerPill.append(pocketIcon('speaker'), el('span', '', 'Speaker'))
      const mutePill = el('span', 'pk-call-btn is-pill')
      mutePill.append(pocketIcon('mute'), el('span', '', 'Mute'))
      const endCircle = el('span', 'pk-call-btn is-circle is-danger')
      endCircle.append(pocketIcon('phoneEnd'))
      footDock.append(speakerPill, mutePill, endCircle)
    } else {
      const msgPill = el('span', 'pk-call-btn is-pill')
      msgPill.append(pocketIcon('chatOutline'), el('span', '', 'Message'))
      const backPill = el('span', `pk-call-btn is-pill${call.status === 'missed' ? ' is-answer' : ''}`)
      backPill.append(pocketIcon('phone'), el('span', '', call.status === 'missed' ? 'Call back' : 'Call again'))
      footDock.append(msgPill, backPill)
    }

    foot.append(footChips, footDock)
    standby.append(head, body, foot)
    primary.append(standby)
    primary.setAttribute('aria-label', `Open ${isObserved ? `${ownerLine} · ` : ''}${callerName} call in Pocket`)
    primary.addEventListener('click', () => openRoute(activity.route))

    const screen = el('div', 'pk-screen')
    screen.append(primary)
    return frameArtifact(screen, activity, options)
  }

  const isVoice = presentation.format === 'voice'
  const senderName = presentation.senderName || presentation.conversationTitle || activity.title || 'Messages'
  const owner = presentation.kind === 'observed' ? `${observedDeviceLine(activity)} · ` : ''
  const title = `${owner}${senderName}`
  const label = `Open ${title} in Messages`
  const open = action(isVoice ? 'pk-card-open' : 'pocket-inline-artifact', isVoice || !activity.summary ? label : `${label}: ${activity.summary}`, () => openRoute(activity.route))
  const card = isVoice ? el('div', 'pocket-inline-artifact') : open
  card.dataset.kind = presentation.kind
  if (isVoice) card.append(open)
  if (!owner) open.append(el('span', 'pk-sr-only', 'Messages'))
  open.append(sceneHeader('messages', senderName, clockTime, owner))
  const summary = el('span', 'pk-inline-summary')
  summary.append(portrait(senderName, 'pocket-inline-avatar', options.avatarUrl, avatarColor(presentation.senderActorId || senderName)))
  if (isVoice) {
    summary.append(renderInlineVoiceNode({ text: activity.summary || '', senderName, senderActorId: presentation.senderActorId }, options.renderInlineVoice))
  } else {
    summary.append(el('span', 'pocket-inline-artifact-copy', activity.summary || ''))
  }
  card.append(summary)
  return frameArtifact(card, activity, options)
}

function buildActivityStack(
  activity: PocketActivity,
  openRoute: (route: PocketRoute) => void,
  options: ActivityRenderOptions = {},
): HTMLSpanElement {
  const stack = document.createElement('span')
  stack.className = 'pocket-artifact-stack'
  stack.dataset.pocketUi = 'true'

  if (options.includeArtifact !== false) {
    const artifact = options.appearance === 'phone'
      ? buildPhoneScreen(activity, openRoute, options)
      : buildReadingArtifact(activity, openRoute, options) || buildThreadArtifact(activity, openRoute, options) || buildMessageArtifact(activity, openRoute, options)
    if (artifact) stack.appendChild(artifact)
  }

  if (options.includeReceipt !== false) {
    const receipt = document.createElement('button')
    receipt.type = 'button'
    receipt.className = 'pocket-receipt'

    const label = document.createElement('span')
    label.className = 'pocket-receipt-kind'
    label.textContent = ICONS[activity.kind]

    const copy = document.createElement('span')
    copy.className = 'pocket-receipt-copy'
    const title = document.createElement('strong')
    const conversation = activity.presentation?.conversationTitle || activity.title
    title.textContent = conversation ? `${presentationLabel(activity)} · ${conversation}` : presentationLabel(activity)
    copy.appendChild(title)
    if (activity.summary) {
      const summary = document.createElement('span')
      summary.textContent = activity.summary
      copy.append(summary)
    }

    const arrow = document.createElement('span')
    arrow.className = 'pocket-receipt-arrow'
    arrow.setAttribute('aria-hidden', 'true')
    arrow.textContent = '›'
    receipt.append(label, copy, arrow)

    receipt.setAttribute('aria-label', `Open ${activity.presentation?.conversationTitle || activity.title} in Pocket`)
    receipt.addEventListener('click', () => openRoute(activity.route))
    stack.appendChild(receipt)

    const detail = actorLine(activity) || activity.summary
    if (detail) {
      const details = document.createElement('details')
      details.className = 'pocket-receipt-details'
      const toggle = document.createElement('summary')
      toggle.textContent = 'Provenance'
      const summary = document.createElement('span')
      summary.textContent = detail
      details.append(toggle, summary)
      stack.appendChild(details)
    }
  }

  return stack
}

export function renderActivityHost(
  host: Element,
  activity: PocketActivity,
  openRoute: (route: PocketRoute) => void,
  options: ActivityRenderOptions = {},
): Element {
  host.setAttribute('data-pocket-host', 'true')
  host.replaceChildren(isolatedActivity(buildActivityStack(activity, openRoute, options)))
  return host
}

export function activityReceipt(
  ctx: SpindleFrontendContext,
  activity: PocketActivity,
  openRoute: (route: PocketRoute) => void,
  options: ActivityRenderOptions = {},
): Element | null {
  const messageId = activity.source?.messageId
  if (!messageId) return null
  const bubble = ctx.dom.findMessageElement(messageId)
  if (!bubble) return null
  const wrapper = ctx.dom.inject(bubble, '<span class="pocket-receipt-host"></span>', 'beforeend')
  wrapper.classList.add('pocket-receipt-host')
  wrapper.setAttribute('data-pocket-activity-id', activity.id)
  const communication = !readingApp(activity) && (activity.kind === 'message' || activity.kind === 'call')
  if (communication) {
    wrapper.setAttribute('data-pocket-host', 'true')
    refreshActivityConnectors([{ host: wrapper, activity, options, owner: '' }], entry => openRoute(entry.route))
    return wrapper
  }
  // Injected receipts may outlive the live journal projection. Keep only the event snapshot here.
  return renderActivityHost(wrapper, activity, openRoute, { ...options, note: undefined, includeArtifact: Boolean(readingApp(activity)), includeReceipt: true })
}
