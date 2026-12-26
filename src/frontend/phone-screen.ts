import type { PocketActivity, PocketRoute } from '../types.js'
import type { ActivityRenderOptions } from './activity.js'
import { activityClock } from '../domain/activity-clock.js'
import { callSummary } from '../domain/phone-events.js'
import { avatarColor } from './components/ui.js'
import { pocketIcon, type PocketIconName } from './components/pocket-icons.js'
import {
  action,
  inlineTile,
  readingApp,
  readingCopy,
  messageRow,
  applyFrameTokens,
  appTile,
  el,
  equalizerBars,
  formatCallDuration,
  portrait,
  renderInlineVoiceNode,
  waveformTrack,
} from './components/inline-primitives.js'

function phoneStatus(time: string, callStatus = ''): HTMLDivElement {
  const status = el('div', 'pocket-phone-status')
  const island = el('span', 'pocket-phone-island')
  if (callStatus) {
    island.dataset.call = callStatus
    if (callStatus === 'connected') {
      const wave = el('span', 'pocket-phone-island-wave')
      wave.setAttribute('aria-hidden', 'true')
      wave.append(document.createElement('i'), document.createElement('i'), document.createElement('i'))
      island.append(wave)
    }
  }
  island.append(el('span', 'pocket-phone-island-dot'))

  const indicators = el('span', 'pocket-phone-indicators')
  indicators.append(pocketIcon('signal'), pocketIcon('wifi'), pocketIcon('battery'))
  status.append(el('span', 'pocket-phone-status-time', time || 'Pocket'), island, indicators)
  return status
}

function appHeader(
  title: string,
  openRoute: () => void,
  avatarUrl?: string,
  groupSpeakers?: Array<{ name: string; url?: string }>,
): HTMLButtonElement {
  const header = action('pocket-phone-app-header', `Open ${title} in Pocket`, openRoute)
  const identity = el('span', 'pocket-phone-header-identity')
  if (groupSpeakers && groupSpeakers.length >= 2) {
    const stack = el('span', 'pk-group-stack')
    stack.setAttribute('aria-hidden', 'true')
    for (const speaker of groupSpeakers.slice(0, 2)) {
      stack.append(portrait(speaker.name, 'pocket-phone-avatar', speaker.url))
    }
    identity.append(stack)
  } else {
    identity.append(portrait(title, 'pocket-phone-avatar', avatarUrl))
  }
  const name = el('strong', 'pocket-phone-conversation-title', title)
  name.append(pocketIcon('arrow'))
  identity.append(name)
  header.append(identity)
  return header
}

function routeFooter(title: string, open: () => void): HTMLButtonElement {
  const button = action('pocket-phone-open-route', `Open in ${title}`, open)
  button.textContent = `Open in ${title}`
  const arrow = el('span', 'pocket-phone-composer-send')
  arrow.append(pocketIcon('arrow'))
  if (title === 'Messages') button.classList.add('pocket-mock-composer')
  button.append(arrow)
  return button
}

function makeCallControl(
  iconName: PocketIconName,
  label: string,
  options: { active?: boolean; danger?: boolean; answer?: boolean; pressed?: boolean; onClick?: (event: MouseEvent) => void } = {},
): HTMLDivElement {
  const wrap = el('div', `pocket-phone-call-control${options.danger ? ' pocket-phone-call-danger' : ''}`)
  const button = el('button', 'pk-call-btn is-circle')
  button.type = 'button'
  button.setAttribute('aria-label', label)
  if (options.active) button.classList.add('is-active')
  if (options.danger) button.classList.add('is-danger')
  if (options.answer) button.classList.add('is-answer')
  if (typeof options.pressed === 'boolean') button.setAttribute('aria-pressed', String(options.pressed))
  button.append(pocketIcon(iconName))
  if (options.onClick) button.addEventListener('click', options.onClick)
  wrap.append(button, el('span', 'pocket-phone-control-caption', label))
  return wrap
}

/** A device cutaway, independent of the compact scene-card renderer. */
export function buildPhoneScreen(activity: PocketActivity, openRoute: (route: PocketRoute) => void, options: ActivityRenderOptions): HTMLElement | null {
  const presentation = activity.presentation
  const app = readingApp(activity)
  if (!app && (!presentation || !['received', 'observed', 'sent', 'batch'].includes(presentation.kind))) return null
  const phone = el('div', 'pocket-inline-frame pocket-phone-device')
  phone.dataset.pocketUi = 'true'
  phone.dataset.appearance = 'phone'
  applyFrameTokens(phone, options)
  const clock = options.clock || activityClock(activity)
  const time = clock.precision === 'exact' ? clock.time : ''
  const screen = el('div', 'pocket-phone-screen')
  screen.append(phoneStatus(time, presentation?.call?.status))
  phone.append(screen)
  const open = () => openRoute(activity.route)

  if (app) {
    phone.dataset.screen = app
    const label = app === 'notes' ? 'Notes' : 'App Store'
    const heading = el('div', 'pk-reading-head', label)
    heading.append(inlineTile(app))
    const content = el('div', 'pk-reading-scroll')
    content.tabIndex = 0
    content.setAttribute('role', 'region')
    content.setAttribute('aria-label', activity.title || label)
    content.append(readingCopy(activity, options, true))
    screen.append(heading, content, routeFooter(label, open), el('span', 'pocket-phone-home-indicator'))
    return phone
  }
  if (!presentation) return null
  const type = presentation.call ? 'call' : presentation.kind === 'batch' ? 'group' : presentation.kind === 'sent' ? 'chat' : 'lock'
  phone.dataset.screen = type
  const recipients = presentation.recipientNames?.filter(Boolean).join(', ') || ''
  const title = presentation.conversationTitle || (type === 'lock' ? presentation.senderName : recipients) || activity.title || 'Messages'

  if (type === 'lock') {
    screen.classList.add('pocket-phone-lock')
    const lockHero = el('div', 'pocket-phone-lock-hero')
    const observed = presentation.kind === 'observed'
    const deviceLabel = observed ? (recipients ? `${recipients}'s phone` : 'Another phone') : 'Your phone'
    const owner = el('span', 'pocket-phone-lock-label')
    owner.append(pocketIcon('lock'), el('span', '', deviceLabel))
    const display = el('span', 'pocket-phone-clock', clock.time || 'New message')
    display.dataset.precision = clock.precision
    lockHero.append(owner)
    if (clock.date) lockHero.append(el('span', 'pocket-phone-lock-caption', clock.date))
    lockHero.append(display)

    const isVoice = presentation.format === 'voice'
    const sender = presentation.senderName || title
    const preview = isVoice ? 'Voice message' : activity.summary || ''
    const openAria = `Open ${observed ? `${deviceLabel} · ` : ''}${sender} in Messages: ${preview}`
    const details = action(isVoice ? 'pocket-phone-notification-body' : 'pocket-phone-notification pocket-phone-notification-body', openAria, open)
    const notification = isVoice ? el('div', 'pocket-phone-notification') : details
    const avatarWrap = el('span', 'pk-avatar-wrap')
    const badge = inlineTile('messages')
    badge.classList.add('pocket-phone-notification-app')
    avatarWrap.append(portrait(sender, 'pocket-phone-avatar', options.avatarUrl), badge)
    const copy = el('span', 'pocket-phone-notification-content')
    const byline = el('span', 'pk-notification-byline')
    byline.append(el('strong', 'pocket-phone-notification-sender', sender))
    if (time) byline.append(el('span', 'pk-notif-time', time))
    copy.append(byline, el('span', 'pocket-phone-notification-copy', preview))
    details.append(avatarWrap, copy)
    if (isVoice) {
      notification.append(details, renderInlineVoiceNode({
        text: activity.summary || '', senderName: sender, senderActorId: presentation.senderActorId,
      }, options.renderInlineVoice))
    }
    const alerts = el('div', 'pocket-phone-notifications')
    alerts.append(notification)
    screen.append(lockHero, alerts, el('span', 'pocket-phone-home-indicator'))
  } else if (type === 'call') {
    const call = presentation.call!
    screen.classList.add('pocket-phone-call')
    screen.dataset.callStatus = call.status

    const isSent = presentation.kind === 'sent'
    const callerName = (isSent ? recipients : presentation.senderName) || activity.title || 'Call'
    const isObserved = presentation.kind === 'observed'
    const displayName = isSent ? `To ${callerName}` : callerName
    const durationText = formatCallDuration(call.durationSeconds)
    const glowColor = avatarColor(isSent ? callerName : presentation.senderActorId || callerName)
    screen.style.setProperty('--caller-glow', glowColor)

    const topbar = el('div', 'pk-ios-topbar')
    const callHeader = action('pocket-phone-app-header pocket-phone-call-header', 'Open call history in Pocket', open)
    const back = el('span', 'pocket-phone-header-back')
    back.append(pocketIcon('back'))
    callHeader.append(back, el('span', 'pocket-phone-app-label', 'Phone'))
    topbar.append(callHeader)
    if (isObserved) {
      const ownerPill = el('span', 'pk-lock-owner-pill')
      ownerPill.append(pocketIcon('lock'), el('span', '', `${recipients || 'Another actor'}'s phone`))
      topbar.append(ownerPill)
    } else if (isSent) {
      topbar.append(el('span', 'pk-call-chip', 'Outgoing'))
    }

    const body = el('div', 'pk-ios-call')

    const poster = el('div', 'pk-ios-poster')
    const kicker = el('div', 'pk-ios-kicker')
    if (call.status === 'connected') kicker.append(equalizerBars())
    kicker.append(el('span', 'pocket-phone-call-status', callSummary(call)))

    const name = el('strong', 'pocket-phone-call-name pk-ios-name', displayName)
    const portraitBox = el('div', 'pk-ios-portrait')
    const halo = el('span', 'pk-call-avatar-ring')
    halo.append(portrait(callerName, 'pocket-phone-avatar', isSent ? options.recipientAvatarUrl : options.avatarUrl, glowColor))
    portraitBox.append(halo)
    poster.append(kicker, name, portraitBox)

    if (call.speakerphone && call.status === 'connected') {
      const speakerBadge = el('span', 'pk-call-chip')
      speakerBadge.append(pocketIcon('speaker'), el('span', '', 'Speakerphone'))
      poster.append(speakerBadge)
    }

    const dock = el('div', 'pk-ios-dock')
    const activityRow = el('div', 'pk-ios-activity-row')
    const activityLeft = el('span', 'pk-ios-activity-label')
    activityLeft.append(
      appTile('phone'),
      el('span', '', call.status === 'connected' ? 'Live Audio' : call.status === 'missed' ? 'Missed Call' : 'Call Summary'),
    )
    const statusChip = el('span', 'pk-call-chip')
    if (call.status === 'connected') {
      statusChip.classList.add('is-live')
      statusChip.textContent = 'Live'
    } else if (call.status === 'missed') {
      statusChip.classList.add('is-missed')
      statusChip.append(pocketIcon('missed'), el('span', '', 'Missed'))
    } else {
      statusChip.textContent = [call.speakerphone ? 'Speaker' : '', durationText || 'Ended'].filter(Boolean).join(' · ')
    }
    activityRow.append(activityLeft, waveformTrack(call.status === 'ended'), statusChip)

    const controls = el('div', 'pocket-phone-call-controls')
    if (call.status === 'connected') {
      controls.dataset.cols = '4'
      const togglePressed = (eventTarget: EventTarget | null) => {
        const button = eventTarget as HTMLElement | null
        if (!button || typeof button.getAttribute !== 'function') return
        const next = button.getAttribute('aria-pressed') !== 'true'
        button.setAttribute('aria-pressed', String(next))
        button.classList.toggle('is-active', next)
      }
      controls.append(
        makeCallControl('speaker', 'Speaker', {
          active: call.speakerphone,
          pressed: call.speakerphone,
          onClick: (event) => togglePressed(event.currentTarget),
        }),
        makeCallControl('mute', 'Mute', {
          pressed: false,
          onClick: (event) => togglePressed(event.currentTarget),
        }),
        makeCallControl('chatOutline', 'Message', { onClick: () => openRoute(activity.route) }),
        makeCallControl('phoneEnd', 'End', { danger: true, onClick: () => openRoute(activity.route) }),
      )
    } else {
      controls.dataset.cols = '3'
      controls.append(
        makeCallControl('chatOutline', 'Message', { onClick: () => openRoute(activity.route) }),
        makeCallControl('phone', call.status === 'missed' ? 'Call back' : 'Call again', {
          answer: call.status === 'missed',
          onClick: () => openRoute(activity.route),
        }),
        makeCallControl('back', 'History', { onClick: () => openRoute(activity.route) }),
      )
    }

    dock.append(activityRow, controls)
    body.append(poster, dock)
    screen.append(topbar, body, el('span', 'pocket-phone-home-indicator'))
  } else {
    screen.classList.add('pocket-phone-chat')
    const rawMessages = type === 'group'
      ? presentation.batchMessages || []
      : [{ senderName: presentation.senderName || 'You', senderActorId: presentation.senderActorId, format: presentation.format, text: activity.summary || '', direction: 'sent' as const }]

    const groupSpeakers: Array<{ name: string; url?: string }> = []
    if (type === 'group') {
      const seen = new Set<string>()
      for (const msg of rawMessages) {
        if (msg.direction === 'sent') continue
        const key = msg.senderActorId || msg.senderName
        if (!seen.has(key)) {
          seen.add(key)
          groupSpeakers.push({ name: msg.senderName, url: options.avatars?.[msg.senderActorId || ''] })
        }
        if (groupSpeakers.length >= 2) break
      }
    }

    screen.append(appHeader(title, open, type === 'chat' ? options.recipientAvatarUrl : undefined, groupSpeakers))

    const thread = el('div', 'pocket-phone-thread')
    thread.tabIndex = 0
    thread.setAttribute('role', 'region')
    thread.setAttribute('aria-label', `${title} conversation`)

    const stamp = [clock.date, clock.time].filter(Boolean).join(' · ')
    if (stamp) thread.append(el('span', 'pk-thread-stamp', stamp))
    for (const [index, message] of rawMessages.entries()) {
      thread.append(messageRow(message, presentation.batchMessages?.[index - 1], activity.route, openRoute, options, true))
    }
    if (type === 'chat') thread.append(el('span', 'pocket-phone-delivery', 'Delivered'))
    screen.append(thread, routeFooter('Messages', open), el('span', 'pocket-phone-home-indicator'))
  }

  return phone
}
