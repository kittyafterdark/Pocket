import { builtinStickerUrl } from '../builtin-sticker-assets.js'
import { changePin, messageIcon, messageMenu, messagePortrait, messagesInbox, visibleChats } from './messages-inbox.js'
import {datingFor} from '../../domain/lumistry.js'
import {renderSpotifyShareCard} from '../components/spotify-share.js'
import {renderLumistryCapture} from '../components/lumistry-capture.js'
import type { PhoneMessage, PhoneState, PocketContextReference, PocketConversation, PocketRelay } from '../../types.js'
import { conversationActorIds, listPocketActors, resolvePocketActor } from '../../domain/actors.js'
import { counterpartActorIds, conversationDeviceActorIds, conversationTitleForDevice, conversationUnreadForDevice, conversationVisibleOnDevice, deviceActorName, messageDirection } from '../../domain/device.js'
import { avatarColor, showPocketSheet } from '../components/ui.js'
import { eventStripe } from '../components/event-invite.js'
import { button, el, formatTime, inputValue } from '../shared.js'
import { cleanPhoneMessageText } from '../../backend/narrative-content.js'
import { eventSuggestionReady } from '../../domain/scheduler.js'
import { conversationSceneBoundary, messageContinuityBoundary, messageClock } from '../../domain/message-continuity.js'
import type { PageAction } from '../shared.js'
import { fieldBlock, identityBlock, sectionBlock } from '../components/ui.js'

type Page = { page: HTMLDivElement; content: HTMLDivElement }

/** Center within the message scroller without moving a phone, dock, or host ancestor. */
export function centerMessageInThread(thread: HTMLElement, target: HTMLElement): void {
  const frame = thread.getBoundingClientRect(), targetFrame = target.getBoundingClientRect()
  const scale = thread.offsetHeight && frame.height ? frame.height / thread.offsetHeight : 1
  const top = thread.scrollTop + (targetFrame.top - frame.top) / scale - thread.clientTop - (thread.clientHeight - targetFrame.height / scale) / 2
  thread.scrollTop = Math.max(0, Math.min(Math.max(0, thread.scrollHeight - thread.clientHeight), top))
}

export interface MessagesViewHost {
  inbox?: { query: string; filter: 'All' | 'Unread' | 'Groups'; scrollTop: number }
  pinnedIds?: readonly string[]
  togglePin?(conversationId: string, replaceId?: string): void
  lovedIds?: ReadonlySet<string>
  toggleLove?(conversationId: string, messageId: string): void
  selectionMode?: boolean
  selectedConversationIds?: Set<string>
  deletingConversations?: boolean
  setSelectionMode?(value: boolean): void
  onCleanup?(cleanup: () => void): void
  toggleConversationSelection?(id: string): void
  selectAllConversations?(ids: string[]): void
  deleteConversations?(ids: string[], anchor: HTMLElement): void
  dating?:boolean
  datingPhotoAction?(conversationId:string,messageId:string):void
  datingPhotoAvailable?:boolean
  datingPhotoBusy?:boolean
  stickerTray?:HTMLElement
  attach?(conversationId:string):void
  openPhoto?(message:PhoneMessage):void
  chatTheme?(conversationId:string):void
  timeskip?(conversationId:string):void
  state: PhoneState
  selectedConversationId: string
  deviceOwnerActorId: string
  readOnlyDevice: boolean
  selectedMessageId: string
  /** One-shot navigation target. Empty disables the legacy selected-message reveal. */
  scrollToMessageId?: string
  /** The controller restores the existing thread anchor after same-thread updates. */
  preserveThreadScroll?: boolean
  selectedView: 'thread' | 'new-group' | 'group-editor' | 'group-detail'
  groupDraft: { title: string; participants: string[] } | undefined
  updateGroupDraft(draft: { title: string; participants: string[] }): void
  groupSaving: boolean
  saveGroup(type: string, payload: Record<string, unknown>): void
  openContacts(): void
  startContactGroup(title: string, participants: string[]): void
  generationAvailable: boolean
  busyConversations: Map<string, { speakerContactId: string; phase: 'checking' | 'pending' }>
  selectedGroupSpeakerId: string
  draft: string
  updateDraft(conversationId: string, value: string): void
  page(title: string, subtitle?: string, action?: PageAction): Page
  empty(title: string, copy: string): HTMLDivElement
  iconButton(name: string, label: string): HTMLButtonElement
  selectConversation(conversationId: string, view?: 'thread' | 'new-group' | 'group-editor' | 'group-detail'): void
  openActor(actorId: string): void
  openDirect(contactId: string): void
  send(type: string, payload?: Record<string, unknown>): void
  generateReply(conversationId: string, speakerContactId?: string): void
  cancelReply(conversationId: string): void
  selectGroupSpeaker(conversationId: string, speakerContactId: string): void
  composerState(conversationId: string, held: boolean): void
  messageAnyway(conversationId: string): void
  manualOverride: boolean
  continueRelay(): void
  continueArrival(conversationId: string): void
  openRoleplay(): void
  openTimeline(eventId: string): void
  quickstartEvent?(conversationId: string, eventId: string): void
  scheduleEventSuggestion(conversationId: string, messageId: string): void
  declineEventSuggestion(conversationId: string, messageId: string): void
  showReferenceSheet(conversationId: string): void
  cancelReference(referenceId: string): void
  rearmReference(referenceId: string): void
  showConversationGenerationInfo(conversationId: string): void
  showOutgoingPrompt(conversationId: string): void
  shouldFocusHandoff(relayId: string): boolean
  showGenerationInfo(message: PhoneMessage): void
  renderVoiceMessage?(message: PhoneMessage): HTMLElement
  back(): void
}

const PAUSE_COPY = {
  ended: 'stopped responding.',
  busy: 'is busy right now.',
  away: 'went unavailable.',
  sleeping: 'went offline for the night.',
  unknown: 'stopped responding.',
} as const

const LOCAL_COPY = {
  in_scene: 'is currently with you.',
  arrived: 'is here now.',
  took_action: 'continued this in the main conversation.',
  continued_in_person: 'continued this in person.',
} as const

function conversationTitle(state: PhoneState, conversation: PocketConversation, deviceOwnerActorId: string): string {
  return conversationTitleForDevice(state, conversation, deviceOwnerActorId)
}


function newConversationView(host: MessagesViewHost): HTMLDivElement {
  if (host.readOnlyDevice) return host.empty('Inspection mode', 'Switch back to the roleplay Persona device to create or send conversations.')
  const { page, content } = host.page('New Message', 'Choose a contact or start a group')
  page.classList.add('lp-messages-picker')
  const search = el('input', 'lp-input')
  search.type = 'search'; search.placeholder = 'Who are we texting?'; search.setAttribute('aria-label', 'Search recipients')
  const startGroup = button('＋ New group', 'lp-button lp-button-primary')
  startGroup.disabled = listPocketActors(host.state).length < 2
  startGroup.addEventListener('click', () => host.selectConversation('', 'group-editor'))
  content.append(search, startGroup)
  const collections = host.state.contactGroups || []
  if (collections.length) {
    const { section, body } = sectionBlock('Your contact groups', 'Start a chat with a saved collection.')
    for (const group of collections) {
      const start = button(`${group.name} · ${group.memberIds.length}`, 'lp-button lp-button-quiet')
      start.disabled = group.memberIds.length < 2
      start.addEventListener('click', () => host.startContactGroup(group.name, group.memberIds))
      body.append(start)
    }
    content.append(section)
  }

  const { section: directSection, body: directBody } = sectionBlock(
    'Direct message',
    'Start or reopen a private Pocket conversation.',
  )
  const latest = new Map<string, number>()
  for (const conversation of host.state.conversations) {
    if (conversation.kind !== 'direct' || !conversationVisibleOnDevice(host.state, conversation, host.deviceOwnerActorId)) continue
    const time = Date.parse(conversation.messages.at(-1)?.createdAt || conversation.updatedAt || '') || 0
    for (const id of conversationActorIds(conversation)) latest.set(id, Math.max(latest.get(id) || 0, time))
  }
  const contacts = [...host.state.contacts].sort((a, b) => (latest.get(b.id) || 0) - (latest.get(a.id) || 0) || a.name.localeCompare(b.name))
  let sectionLabel = ''
  for (const contact of contacts) {
    const label = latest.has(contact.id) ? 'Recent' : 'All contacts'
    if (label !== sectionLabel) { directBody.append(el('div', 'lp-eyebrow', label)); sectionLabel = label }
    const row = button('', 'lp-message-picker-row')
    row.type = 'button'
    const actor = resolvePocketActor(host.state, contact.id)
    const avatar = el('span', 'lp-avatar', contact.name.slice(0, 1).toUpperCase())
    if (actor?.accent) avatar.style.setProperty('--contact-accent', actor.accent)
    if (actor?.avatarUrl) {
      const image = el('img'); image.src = actor.avatarUrl; image.alt = ''; image.style.objectPosition = `${contact.avatarFocus?.x ?? 50}% ${contact.avatarFocus?.y ?? 50}%`; avatar.replaceChildren(image)
    }
    row.append(
      avatar,
      identityBlock({ name: contact.name, meta: contact.role }),
      el('span', 'lp-message-picker-chevron', '›'),
    )
    row.addEventListener('click', () => host.openDirect(contact.id))
    row.dataset.search = `${contact.name} ${contact.role}`.toLocaleLowerCase()
    directBody.appendChild(row)
  }
  if (!contacts.length) directBody.appendChild(el('p', 'lp-copy', 'No contacts are available yet.'))

  const { section: groupSection, body: groupBody } = sectionBlock(
    'Someone missing?',
    'Bring another person into your Pocket.',
  )
  const addContact = button('＋ Add a contact', 'lp-button lp-button-quiet')
  addContact.addEventListener('click', () => host.openContacts())
  groupBody.appendChild(addContact)
  const noMatches = el('p', 'lp-copy', 'Nobody by that name yet. Try another search or add a contact.')
  noMatches.hidden = true
  search.addEventListener('input', () => {
    const query = search.value.trim().toLocaleLowerCase()
    let count = 0
    for (const row of directBody.querySelectorAll<HTMLElement>('[data-search]')) {
      row.hidden = !row.dataset.search!.includes(query)
      if (!row.hidden) count++
    }
    for (const heading of directBody.querySelectorAll<HTMLElement>('.lp-eyebrow')) heading.hidden = !!query
    noMatches.hidden = count > 0 || !query
  })
  directBody.appendChild(noMatches)

  content.append(directSection, groupSection)
  return page
}

function groupEditor(host: MessagesViewHost, conversation: PocketConversation | null): HTMLDivElement {
  if (host.readOnlyDevice) return host.empty('Inspection mode', 'Switch back to the roleplay Persona device to modify group membership.')
  let saveGroup = () => {}
  const { page, content } = host.page(conversation ? 'Group Details' : 'New Group', 'Choose at least two contacts', { label: 'Save', callback: () => saveGroup() })
  page.classList.add('lp-messages-picker')
  const title = el('input', 'lp-input')
  title.placeholder = 'Group name'; title.setAttribute('aria-label', title.placeholder)
  title.value = host.groupDraft?.title ?? conversation?.title ?? ''
  const choices = el('div', 'lp-contact-checklist lp-participant-picker')
  const selected = new Set(host.groupDraft?.participants ?? (conversation ? conversationActorIds(conversation) : []))
  const count = el('p', 'lp-copy')
  const selectedNames = el('div', 'lp-selected-members')
  count.setAttribute('role', 'status')
  const save = page.querySelector<HTMLButtonElement>('.lp-nav-action:last-child')!
  const remember = () => {
    const participants = [...choices.querySelectorAll<HTMLInputElement>('input:checked')].map(entry => entry.value)
    host.updateGroupDraft({ title: title.value, participants })
    count.textContent = `${participants.length} selected · choose at least two people`
    selectedNames.replaceChildren(...participants.map(id => el('span', 'lp-chip', resolvePocketActor(host.state, id)?.name || id)))
    save.disabled = participants.length < 2 || host.groupSaving
    if (host.groupSaving) save.textContent = 'Saving…'
  }
  title.addEventListener('input', remember)
  const search = el('input', 'lp-input'); search.type = 'search'; search.placeholder = 'Search group members'
  search.setAttribute('aria-label', search.placeholder)
  const noMatches = el('p', 'lp-copy', 'No matching members.'); noMatches.hidden = true
  search.addEventListener('input', () => {
    const query = search.value.trim().toLocaleLowerCase()
    for (const row of choices.querySelectorAll<HTMLElement>('.lp-picker-row')) row.hidden = !row.textContent!.toLocaleLowerCase().includes(query)
    noMatches.hidden = !!choices.querySelector('.lp-picker-row:not([hidden])')
  })

  for (const actor of listPocketActors(host.state)) {
    const row = el('label', 'lp-picker-row')
    const checkbox = el('input', 'lp-visually-hidden')
    checkbox.type = 'checkbox'
    checkbox.value = actor.actorId
    checkbox.checked = selected.has(actor.actorId)

    const avatar = el('span', 'lp-picker-avatar', actor.name.slice(0, 1).toUpperCase())
    avatar.style.setProperty('--message-accent', actor.accent)
    if (actor.avatarUrl) {
      const image = el('img'); image.src = actor.avatarUrl; image.alt = ''; avatar.replaceChildren(image)
    }

    const identity = identityBlock({
      name: actor.name,
      meta: `${actor.role}${actor.kind === 'discovered' ? ' · discovered' : ''}`,
    })
    const check = el('span', 'lp-picker-check', '✓')
    const sync = () => { row.dataset.selected = String(checkbox.checked) }
    checkbox.addEventListener('change', sync)
    checkbox.addEventListener('change', remember)
    sync()
    row.append(avatar, identity, checkbox, check)
    choices.appendChild(row)
  }

  saveGroup = () => {
    const participantActorIds = [...choices.querySelectorAll<HTMLInputElement>('input:checked')].map((entry) => entry.value)
    if (participantActorIds.length < 2) return
    save.disabled = true; save.textContent = conversation ? 'Saving…' : 'Creating…'
    if (host.groupSaving) return
    host.saveGroup(conversation ? 'lumiphone:update_conversation' : 'lumiphone:create_conversation', {
      conversationId: conversation?.id, title: title.value.trim(), participantActorIds,
    })
  }

  content.append(fieldBlock('Group name', title), count, selectedNames, search, choices, noMatches)
  remember()
  if (conversation) {
    const remove = button('Delete group', 'lp-button lp-button-danger')
    remove.addEventListener('click', () => {
      if (host.deleteConversations) host.deleteConversations([conversation.id], remove)
      else host.send('lumiphone:delete', { kind: 'conversation', id: conversation.id })
    })
    content.appendChild(remove)
  }
  return page
}
function participantAvatar(actor: NonNullable<ReturnType<typeof resolvePocketActor>>, continuation = false): HTMLDivElement {
  const node = el('div', continuation ? 'lp-group-avatar lp-group-avatar-spacer' : 'lp-group-avatar', actor.name.slice(0, 1).toUpperCase())
  node.style.setProperty('--message-accent', actor.accent)
  if (!continuation && actor.avatarUrl) {
    const image = el('img'); image.src = actor.avatarUrl; image.alt = ''; node.replaceChildren(image)
  }
  return node
}

function handoffActivity(host: MessagesViewHost, conversation: PocketConversation, relay: PocketRelay): HTMLDivElement {
  const continuation = relay.continuation
  const failed = relay.status === 'pending' && (continuation.state === 'blocked' || continuation.state === 'failed' || continuation.state === 'stopped' || Boolean(relay.injectionError))
  const completed = relay.status === 'consumed' || continuation.state === 'completed'
  const generating = !failed && !completed && Boolean(relay.injectedAt || continuation.state === 'started')
  const accepted = !failed && !completed && !generating && continuation.state === 'accepted'
  const state = completed ? 'completed' : failed ? 'failed' : generating ? 'generating' : accepted ? 'accepted' : 'preparing'
  const actor = host.state.contacts.find((entry) => entry.id === relay.contactId)?.name || conversation.title || 'Conversation'
  const activity = el('div', 'lp-handoff-activity')
  activity.dataset.relayId = relay.id
  activity.dataset.state = state
  activity.setAttribute('role', 'status')
  const primary = el('div', 'lp-handoff-primary')
  const mark = el('span', 'lp-handoff-mark', completed ? '✓' : failed ? '!' : '')
  const copy = el('div', 'lp-grow')
  const arrival = relay.kind === 'arrival'
  const title = arrival
    ? completed ? 'Continued toward arrival' : failed ? 'Couldn’t continue toward arrival' : generating ? 'Continuing toward arrival…' : accepted ? 'Host accepted the arrival bridge' : 'Preparing arrival bridge…'
    : completed ? 'Continued in roleplay' : failed ? 'Couldn’t continue in roleplay' : generating ? 'Continuing in roleplay…' : accepted ? 'Host accepted the handoff' : 'Preparing roleplay handoff…'
  const subtitle = arrival
    ? completed ? `${actor} is still marked on the way until the RP establishes arrival.` : failed ? continuation.error || relay.injectionError || 'The arrival bridge is still pending.' : generating ? `${actor} is moving toward you; you can continue chatting.` : accepted ? 'Waiting for arrival-relay injection.' : `${actor} is moving toward you; you can continue chatting. After a quiet moment, Pocket continues the roleplay.`
    : completed ? `${actor} continued in the main RP.` : failed ? continuation.error || relay.injectionError || 'The handoff is still pending.' : generating ? 'Pocket delivered the conversation context to the scene.' : accepted ? 'Waiting for relay injection.' : 'Gathering the latest phone exchange.'
  copy.append(el('strong', '', title), el('span', 'lp-copy', subtitle))
  primary.append(mark, copy)
  if (completed) {
    const open = button('Open RP', 'lp-handoff-action'); open.addEventListener('click', () => host.openRoleplay()); primary.appendChild(open)
  } else if (failed) {
    const retry = button('Retry', 'lp-handoff-action'); retry.addEventListener('click', () => host.continueRelay()); primary.appendChild(retry)
  }
  activity.appendChild(primary)

  const more = el('details', 'lp-handoff-more')
  const summary = el('summary', '', 'More')
  const secondary = el('div', 'lp-handoff-secondary')
  if (relay.status === 'pending') {
    const anyway = button('Message anyway', 'lp-button lp-button-quiet'); anyway.addEventListener('click', () => host.messageAnyway(conversation.id)); secondary.appendChild(anyway)
  }
  if (relay.timelineEventId) {
    const timeline = button('Timeline handoff', 'lp-button lp-button-quiet'); timeline.addEventListener('click', () => host.openTimeline(relay.timelineEventId)); secondary.appendChild(timeline)
  }
  const permissions = continuation.permissions
    ? `chat mutation ${continuation.permissions.chatMutation ? 'granted' : 'missing'} · generation ${continuation.permissions.generation ? 'granted' : 'missing'}`
    : 'not checked'
  const diagnostics = el('div', 'lp-handoff-diagnostics')
  for (const row of [
    `Relay: ${relay.id}`,
    `State: ${continuation.state}`,
    `Invoked: ${continuation.invokedAt || 'not yet'}`,
    `Permissions: ${permissions}`,
    `Method: ${continuation.method || 'not called'}`,
    `Host accepted: ${continuation.hostAcceptedAt || 'no'}`,
    `Generation event: ${continuation.generationStartedAt || 'not observed'}`,
    `Generation completed: ${continuation.generationCompletedAt || 'not observed'}`,
    `Generation ID: ${continuation.generationId || 'none'}`,
    `Relay snapshot: ${relay.conversationTail.text.length} chars`,
    `Recent exchange: ${relay.relayExchangeMessageCount ?? relay.conversationTail.recentMessageIds.length} messages`,
    `Serialized relay: ${relay.serializedRelayChars || 0} chars`,
    `Injected: ${relay.injectedAt ? `yes · ${relay.injectedGenerationId || 'generation association pending'}` : 'no'}`,
    `Consumption: ${relay.status}`,
    relay.injectionError ? `Injection error: ${relay.injectionError}` : '',
    continuation.error ? `Error: ${continuation.error}` : '',
  ].filter(Boolean)) diagnostics.appendChild(el('span', 'lp-copy', row))
  const decision = conversation.lastDecision
  if (decision?.relayId === relay.id) diagnostics.appendChild(el('span', 'lp-copy', `Channel decision: ${decision.rawAction} → ${decision.normalizedAction}${decision.reason ? ` · ${decision.reason}` : ''}${decision.normalizationReason ? ` · ${decision.normalizationReason}` : ''}`))
  secondary.appendChild(diagnostics)
  if (relay.serializedRelay) {
    const serialized = el('details', 'lp-channel-diagnostic')
    serialized.append(el('summary', '', 'View serialized relay'), el('pre', 'lp-code-block', relay.serializedRelay))
    secondary.appendChild(serialized)
  }
  more.append(summary, secondary)
  activity.appendChild(more)
  if (host.shouldFocusHandoff(relay.id)) {
    activity.dataset.focus = 'true'
    requestAnimationFrame(() => {
      if (!activity.isConnected) return
      const thread = activity.closest<HTMLElement>('[data-pocket-thread]')
      if (thread?.isConnected) centerMessageInThread(thread, activity)
    })
  }
  return activity
}

function referenceAttachment(host: MessagesViewHost, reference: PocketContextReference): HTMLDivElement {
  const node = el('div', 'lp-reference-attachment')
  node.dataset.referenceId = reference.id
  node.dataset.state = reference.status
  node.setAttribute('role', 'status')
  const copy = el('div', 'lp-grow')
  const title = reference.status === 'failed'
    ? 'Reference wasn’t delivered'
    : reference.status === 'injected'
      ? 'Reference attached to roleplay generation'
      : 'Attached to next roleplay turn'
  const scope = reference.scope === 'selected_messages'
    ? `${reference.messages.length} selected message${reference.messages.length === 1 ? '' : 's'}`
    : reference.scope === 'recent_messages' ? 'Recent messages' : 'Current conversation'
  copy.append(el('strong', '', title), el('span', 'lp-copy', `${reference.conversationTitle} · ${scope}`))
  const mark = el('span', 'lp-reference-mark', reference.status === 'failed' ? '!' : reference.status === 'injected' ? '↗' : '✓')
  const actions = el('div', 'lp-reference-actions')
  if (reference.status === 'armed') {
    const roleplay = button('Return to roleplay', 'lp-reference-action')
    roleplay.addEventListener('click', () => host.openRoleplay())
    const cancel = button('Cancel', 'lp-reference-action lp-reference-action-quiet')
    cancel.addEventListener('click', () => host.cancelReference(reference.id))
    actions.append(roleplay, cancel)
  } else if (reference.status === 'failed') {
    const retry = button('Attach again', 'lp-reference-action')
    retry.addEventListener('click', () => host.rearmReference(reference.id))
    const cancel = button('Dismiss', 'lp-reference-action lp-reference-action-quiet')
    cancel.addEventListener('click', () => host.cancelReference(reference.id))
    actions.append(retry, cancel)
  }
  const head = el('div', 'lp-reference-head')
  head.append(mark, copy, actions)
  node.appendChild(head)
  node.appendChild(el('p', 'lp-reference-safety', reference.status === 'injected'
    ? 'Pocket supplied this as context only; participant scene presence was not changed.'
    : reference.status === 'failed' ? reference.error || 'The reference remains available to attach again.'
      : 'Pocket will wait for your RP message. This does not move any participant into the scene.'))
  const diagnostics = el('details', 'lp-reference-diagnostics')
  const body = el('div', 'lp-handoff-diagnostics')
  for (const row of [
    `Reference: ${reference.id}`,
    `Status: ${reference.status}`,
    `Scope: ${reference.scope}`,
    `Messages: ${reference.messages.length}`,
    `Bound user message: ${reference.boundUserMessageId || 'waiting for next RP turn'}`,
    `Generation: ${reference.injectedGenerationId || 'not bound'}`,
    `Injected: ${reference.injectedAt || 'no'}`,
    `Serialized reference: ${reference.serializedReferenceChars || 0} chars`,
    reference.error ? `Error: ${reference.error}` : '',
  ].filter(Boolean)) body.appendChild(el('span', 'lp-copy', row))
  if (reference.serializedReference) {
    const serialized = el('details', 'lp-channel-diagnostic')
    serialized.append(el('summary', '', 'View serialized reference'), el('pre', 'lp-code-block', reference.serializedReference))
    body.appendChild(serialized)
  }
  diagnostics.append(el('summary', '', 'Diagnostics'), body)
  node.appendChild(diagnostics)
  return node
}

/** A mark-read acknowledgement changes receipts, not the interaction in progress.
 * Do not replace an active composer, voice player, menu or message sheet. */
export function patchThreadReadState(shell: HTMLElement, state: PhoneState, owner: string, conversationId: string): boolean {
  const log = shell.querySelector<HTMLElement>('.lp-messages-log')
  if (!log || log.dataset.pocketThread !== conversationId) return false
  const chat = state.conversations.find(c => c.id === conversationId)
  if (!chat || !conversationVisibleOnDevice(state, chat, owner)) return false
  const nodes = log.querySelectorAll<HTMLElement>('[data-message-id]')
  if (nodes.length !== chat.messages.length || chat.messages.some((m, i) => nodes[i].dataset.messageId !== m.id)) return false
  const opened = shell.querySelector<HTMLElement>('dialog[open] .lp-messages-detail')
  for (const [index, bubble] of nodes.entries()) {
    const message = chat.messages[index]
    if (message.call || message.timeskip || bubble.dataset.delivery === message.status) continue
    const detail = `${messageClock(state, message).label} · ${message.status}`
    bubble.dataset.delivery = message.status
    bubble.title = detail
    const time = bubble.querySelector('.lp-bubble-time')
    if (time) time.textContent = detail
    const more = bubble.querySelector<HTMLButtonElement>('.lp-message-more')
    if (more) more.title = `Message actions · ${detail}`
    if (opened?.dataset.detailFor === message.id) opened.textContent = detail
    const receipt = bubble.querySelector<HTMLElement>('.lp-messages-receipt')
    if (receipt) {
      if (index !== nodes.length - 1 || bubble.dataset.sender !== 'persona') receipt.remove()
      else { receipt.dataset.status = message.status; receipt.textContent = message.status }
    }
  }
  return true
}

export function renderMessagesView(host: MessagesViewHost): HTMLDivElement {
  const dating=typeof host.dating==='boolean'?host.dating:host.state.conversations.some(c=>c.id===host.selectedConversationId&&c.channel==='dating')
  const selectedConversation = host.state.conversations.find((item) => item.id === host.selectedConversationId && Boolean(item.channel==='dating')===Boolean(dating) && conversationVisibleOnDevice(host.state, item, host.deviceOwnerActorId)) || null
  if (host.selectedView === 'new-group') return newConversationView(host)
  if (host.selectedView === 'group-editor') return groupEditor(host, null)
  if (selectedConversation?.kind === 'group' && host.selectedView === 'group-detail') return groupEditor(host, selectedConversation)

  if (!selectedConversation) {
    if (!dating) return messagesInbox(host)
    const conversations = host.state.conversations.filter((conversation) => !conversation.archived && Boolean(conversation.channel==='dating')===Boolean(dating) && conversationVisibleOnDevice(host.state, conversation, host.deviceOwnerActorId)).sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt))
    const { page, content } = host.page('Messages', `${conversations.length} conversation${conversations.length === 1 ? '' : 's'}`, !host.readOnlyDevice ? {
      label: 'New', callback: () => host.selectConversation('', 'new-group'),
    } : undefined)
    content.classList.add('lp-conversation-list')
    for (const conversation of conversations) {
      const row = button('', 'lp-conversation-row')
      row.dataset.clickable = 'true'; row.tabIndex = 0; row.setAttribute('role', 'button')
      const titleText = conversationTitle(host.state, conversation, host.deviceOwnerActorId)
      const members = counterpartActorIds(host.state, conversation, host.deviceOwnerActorId)
      const avatar = el('div', 'lp-avatar', conversation.kind === 'group' ? String(members.length) : titleText.slice(0, 1).toUpperCase())
      const directActor = conversation.kind === 'direct' ? resolvePocketActor(host.state, members[0]) : null
      if (directActor?.avatarUrl) {
        const image = el('img'); image.src = directActor.avatarUrl; image.alt = ''; avatar.replaceChildren(image)
      }
      avatar.style.background = avatarColor(members[0] || titleText)
      const latest = conversation.messages.at(-1)
      const description = conversation.replyFailure ? 'Reply interrupted · retry in chat' : latest
        ? `${conversation.kind === 'group' && latest.sender === 'contact' ? `${latest.senderName}: ` : ''}${latest.text}`
        : ''
      const identity = identityBlock({ name: titleText, meta: latest ? formatTime(latest.createdAt) : '', description })
      row.append(avatar, identity)
      const unread = conversationUnreadForDevice(host.state, conversation, host.deviceOwnerActorId)
      if (unread) row.appendChild(el('span', 'lp-unread', String(unread)))
      const open = () => host.selectConversation(conversation.id)
      row.addEventListener('click', open)
      row.addEventListener('keydown', (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); open() } })
      content.appendChild(row)
    }
    if (!conversations.length) content.appendChild(host.empty('No conversations yet', 'Open Contacts to message a character, Council member, or Pocket NPC.'))
    return page
  }

  const conversation = selectedConversation
  const titleText = conversationTitle(host.state, conversation, host.deviceOwnerActorId)
  const page = el('div', 'lp-thread')
  if(conversation.channel==='dating'){page.classList.add('lumistry','lumistry-thread');page.dataset.lumistryTheme=datingFor(host.state,conversation.datingOwnerId).theme}
  const nav = el('header', 'lp-nav')
  const back = button('‹ Back', 'lp-nav-action')
  back.addEventListener('click', () => host.back())
  const title = el('div', 'lp-nav-title', titleText)
  const memberActorIds = conversationDeviceActorIds(host.state, conversation)
  const counterpartIds = counterpartActorIds(host.state, conversation, host.deviceOwnerActorId)
  title.appendChild(el('span', 'lp-nav-subtitle', host.readOnlyDevice ? `${conversation.kind === 'group' ? memberActorIds.length : 2} participants · inspection mode` : conversation.kind === 'group' ? `${memberActorIds.length} participants` : 'Direct message'))
  const menu = el('details', 'lp-conversation-menu')
  const menuToggle = el('summary', 'lp-nav-action', '⋯')
  menuToggle.setAttribute('aria-label', 'Conversation menu');menuToggle.dataset.appearanceFocus='chat-menu'
  const menuSheet = el('div', 'lp-conversation-menu-sheet')
  const menuAction = (label: string, callback: () => void): HTMLButtonElement => {
    const action = button(label, 'lp-conversation-menu-action')
    action.addEventListener('click', () => {
      menu.open = false
      if (!dating) menuToggle.focus({ preventScroll: true })
      callback()
    })
    return action
  }
  const viewProfile = () => {
    if (!dating && host.readOnlyDevice) {
      const people = el('div', 'lp-sheet-actions')
      for (const id of counterpartIds) people.append(el('span', 'lp-copy', deviceActorName(host.state, id)))
      const sheet = showPocketSheet(page.ownerDocument.activeElement === menuToggle ? menuToggle : profile, titleText, people)
      host.onCleanup?.(() => sheet?.dismiss())
    } else if (conversation.kind === 'group') host.selectConversation(conversation.id, 'group-detail')
    else if (counterpartIds[0]) host.openActor(counterpartIds[0])
  }
  const profile = button('', 'lp-messages-person')
  menuSheet.appendChild(menuAction(conversation.kind === 'group' ? 'Participants' : 'Contact info', viewProfile))
  if (!dating) {
    page.classList.add('lp-messages-thread')
    nav.classList.add('lp-messages-thread-head')
    const unread = visibleChats(host).filter(chat => chat !== conversation && conversationUnreadForDevice(host.state, chat, host.deviceOwnerActorId)).length
    back.classList.add('lp-messages-pill'); back.setAttribute('aria-label', '‹ Back'); back.replaceChildren(messageIcon('back'))
    if (unread) back.append(el('span', 'lp-messages-count', unread > 99 ? '99+' : String(unread)))
    profile.onclick = viewProfile; profile.setAttribute('aria-label', `View ${titleText}`); profile.title = titleText
    title.classList.add('lp-messages-nameplate')
    title.replaceChildren(el('span', '', titleText), messageIcon('next'))
    profile.append(messagePortrait(host, conversation), title)
    menu.classList.add('lp-messages-menu'); menuToggle.classList.add('lp-messages-circle')
    if (!host.readOnlyDevice && host.togglePin) {
      const pinned = host.pinnedIds?.includes?.(conversation.id)
      menuSheet.append(menuAction(pinned ? 'Unpin conversation' : 'Pin conversation', () => changePin(host, conversation, menuToggle)))
    }
  }
  const referenceAction = menuAction('Reference in roleplay', () => host.showReferenceSheet(conversation.id))
  referenceAction.disabled = host.readOnlyDevice || !conversation.messages.some((message) => message.sender !== 'system')
  menuSheet.appendChild(referenceAction)
  if(host.timeskip){const skip=menuAction('Timeskip',()=>host.timeskip!(conversation.id));skip.disabled=host.readOnlyDevice;menuSheet.append(skip)}
  if(host.chatTheme)menuSheet.append(menuAction('Chat theme',()=>host.chatTheme!(conversation.id)))
  menuSheet.appendChild(menuAction('View Timeline', () => host.openTimeline('')))
  menuSheet.appendChild(menuAction('Generation info', () => host.showConversationGenerationInfo(conversation.id)))
  menuSheet.appendChild(menuAction('Outgoing prompt', () => host.showOutgoingPrompt(conversation.id)))
  if (!dating && !host.readOnlyDevice && host.deleteConversations) {
    const remove = menuAction('Delete conversation', () => host.deleteConversations?.([conversation.id], menuToggle))
    remove.dataset.destructive = 'true'; menuSheet.append(remove)
  }
  menu.append(menuToggle, menuSheet)
  if (!dating) messageMenu(host, page, menu)
  nav.append(back, dating ? title : profile, menu)
  page.appendChild(nav)

  const referenceSlot = el('div', 'lp-reference-slot')
  const activeReference = [...host.state.references].reverse().find((entry) => entry.conversationId === conversation.id && (
    entry.status === 'armed' || entry.status === 'injected' || entry.status === 'failed'
  ))
  if (activeReference) referenceSlot.appendChild(referenceAttachment(host, activeReference))
  page.appendChild(referenceSlot)

  const busy = host.busyConversations.get(conversation.id)
  const replyBusy = Boolean(busy)
  const directActor = conversation.kind === 'direct' ? resolvePocketActor(host.state, counterpartIds[0] || '') : null
  const directContact = directActor?.contact || null
  const scenePresent = Boolean(directContact?.presence.inScene)
  const bubbles = el('div', 'lp-bubbles')
  if (!dating) {
    bubbles.classList.add('lp-messages-log'); bubbles.tabIndex = 0
    bubbles.setAttribute('role', 'region'); bubbles.setAttribute('aria-label', 'Conversation')
  }
  bubbles.dataset.pocketThread = conversation.id
  bubbles.dataset.conversationKind = conversation.kind
  const availability = scenePresent && conversation.availability.state !== 'local'
    ? { state: 'local' as const, reason: 'in_scene' as const }
    : conversation.availability
  const canCompose = !host.readOnlyDevice && (availability.state !== 'local' || host.manualOverride)
  let dismissMessageActions: (() => void) | undefined
  if (!dating) host.onCleanup?.(() => dismissMessageActions?.())
  const conversationRelays = host.readOnlyDevice ? [] : host.state.relays.filter((entry) => entry.conversationId === conversation.id && entry.status !== 'dismissed')
  const renderedRelayIds = new Set<string>()
  const eventStrip = el('section', 'lp-event-strip'); eventStrip.setAttribute('aria-label','Conversation plans')
  const eventList = el('div', 'lp-event-strip-list')
  const seenInvites = new Set<string>(), seenEvents = new Set<string>(), pendingRows:HTMLElement[] = [], scheduledRows:HTMLElement[] = []
  const inviteKey = (invite: NonNullable<PhoneMessage['eventSuggestion']>) => invite.updateEventId ? `event:${invite.updateEventId}` : invite.id
  const latestInvites = new Map(conversation.messages.flatMap(message => message.eventSuggestion ? [[inviteKey(message.eventSuggestion), message.id] as const] : []))
  const updatingEvents = new Set(conversation.messages.flatMap(message => { const invite=message.eventSuggestion; return invite?.status==='pending' && invite.updateEventId && eventSuggestionReady(invite) && latestInvites.get(inviteKey(invite))===message.id ? [invite.updateEventId] : [] }))
  let priorGroupSpeakerId = ''
  let priorBurstKey = ''
  let priorBubble: HTMLElement | undefined
  let previousMessage: PhoneMessage | undefined
  const sceneBoundary = conversationSceneBoundary(host.state, conversation)
  const daySeparator = (boundary: { label: string; detail: string }) => {
    const separator = el('div', 'lp-conversation-status lp-story-day', boundary.label)
    separator.dataset.storyDay = boundary.label
    separator.setAttribute('role', 'separator'); separator.setAttribute('aria-label', `${boundary.label}. ${boundary.detail}`)
    return separator
  }
  const lastMessage = conversation.messages.at(-1)
  for (const message of conversation.messages) {
    if(message.timeskip){
      const separator=el('div','lp-conversation-status lp-story-day',message.text)
      separator.dataset.messageId=message.id;separator.dataset.timeskip=String(message.timeskip.minutes)
      separator.setAttribute('role','separator');separator.setAttribute('aria-label',message.text)
      bubbles.append(separator);previousMessage=message;priorBurstKey='';priorGroupSpeakerId='';continue
    }
    const boundary = previousMessage ? messageContinuityBoundary(host.state, previousMessage, message) : undefined
    if (boundary) { bubbles.append(daySeparator(boundary)); priorBurstKey = ''; priorGroupSpeakerId = '' }
    const clock = !dating && !message.call ? messageClock(host.state, message) : undefined
    if (clock && !previousMessage && clock.kind !== 'unknown') {
      const day = clock.day && new Intl.DateTimeFormat(undefined, { month:'short', day:'numeric', timeZone:'UTC' }).format(new Date(`${clock.day}T12:00:00Z`))
      const stamp = day ? `${day} · ${clock.label.slice(-5)}` : clock.label
      bubbles.append(el('div', 'lp-messages-stamp', stamp))
    }
    const timeLabel = clock?.label || formatTime(message.createdAt)
    const detail = `${timeLabel} · ${message.status}`
    previousMessage = message
    const bubble = el('div', message.call ? 'lp-conversation-status lp-call-history' : 'lp-bubble lp-message-surface')
    bubble.dataset.messageId = message.id
    bubble.dataset.selected = String(message.id === host.selectedMessageId)
    if (message.call) { bubble.dataset.callStatus = message.call.status; bubble.setAttribute('role', 'separator'); bubble.setAttribute('aria-label', `${message.text} · ${formatTime(message.createdAt)}`) }
    const direction = messageDirection(host.state, conversation, message, host.deviceOwnerActorId)
    bubble.dataset.sender = direction === 'outbound' ? 'persona' : message.sender === 'system' ? 'system' : 'contact'
    const senderActor = message.senderActorId ? resolvePocketActor(host.state, message.senderActorId) : message.sender === 'contact' ? resolvePocketActor(host.state, message.senderContactId || counterpartIds[0] || '') : null
    const resolvedAccent = senderActor?.accent || message.senderAccent || directActor?.accent || ''
    if (direction !== 'outbound') bubble.style.setProperty('--message-accent', resolvedAccent)
    const messageActorId = message.senderActorId || message.senderContactId || senderActor?.actorId || ''
    const burstKey = `${bubble.dataset.sender}:${messageActorId}`
    bubble.dataset.burstContinuation = String(priorBurstKey === burstKey && message.sender !== 'system')
    if (!dating && !message.call && message.sender !== 'system') {
      if (priorBurstKey === burstKey) priorBubble?.classList.remove('lp-messages-tail')
      if (!message.sticker) bubble.classList.add('lp-messages-tail')
      priorBubble = bubble
    }
    priorBurstKey = message.call ? '' : burstKey
    const continuesRun = conversation.kind === 'group' && direction !== 'outbound' && priorGroupSpeakerId === messageActorId
    if (!message.call && conversation.kind === 'group' && direction !== 'outbound' && !continuesRun && senderActor) {
      const sender = button(senderActor?.name || message.senderName, 'lp-bubble-sender lp-actor-link')
      sender.addEventListener('click', () => { if (messageActorId) host.openActor(messageActorId) })
      bubble.appendChild(sender)
    }
    if (message.call) {
      const time = el('time', 'lp-call-history-time', formatTime(message.createdAt)); time.dateTime = message.createdAt
      bubble.append(el('span', '', message.text), time)
    } else {
      if (!message.spotifyShare && !message.sharedCapture && !message.sticker) {
        bubble.append(message.format === 'voice' && host.renderVoiceMessage ? host.renderVoiceMessage(message) : document.createTextNode(message.sender === 'contact' ? cleanPhoneMessageText(message.text) : message.text))
      }
      const time = el('span', 'lp-bubble-time', detail)
      if (!dating) {
        bubble.title = detail; bubble.dataset.delivery = message.status
        if (!host.readOnlyDevice || message.generation || message.origin) time.classList.add('lp-visually-hidden')
      }
      bubble.append(time)
    }
    if(message.spotifyShare)bubble.prepend(renderSpotifyShareCard(message.spotifyShare))
    if(message.sharedCapture)bubble.prepend(renderLumistryCapture(message.sharedCapture))
    if(message.datingPhoto && !message.imageUrl){const described=el('div','lumistry-chat-photo');described.append(el('p','lp-copy',`Photo: ${message.datingPhoto.description}`));if(!host.readOnlyDevice&&host.datingPhotoAction){const make=button('Generate image','lp-button');make.disabled=!host.datingPhotoAvailable||host.datingPhotoBusy===true;make.onclick=()=>host.datingPhotoAction!(conversation.id,message.id);described.append(make)}bubble.prepend(described)}
    if(message.sticker){bubble.classList.add('lp-sticker-message');if(message.sticker.caption)bubble.prepend(el('span','lp-sticker-caption',message.sticker.caption))}
    const stickerImage=message.imageUrl||builtinStickerUrl(message.sticker?.builtinId)
    if (stickerImage) {
      const photo=button('','lp-message-photo');photo.type='button';photo.setAttribute('aria-label',`Open photo from ${message.senderName}`)
      const image=el('img');image.src=stickerImage;image.alt=message.sticker?.description||(message.text==='Photo'?'Photo attachment':message.text);image.loading='lazy'
      photo.append(image);photo.onclick=()=>host.openPhoto?.({...message,imageUrl:stickerImage});bubble.prepend(photo)
    }
    if (message.photo && message.photo.status !== 'ready') {
      const pending=message.photo.status==='pending',status=el('div',`lp-message-photo-status ${pending?'is-pending':'is-failed'}`)
      const indicator=el('span','lp-message-photo-indicator');indicator.setAttribute('aria-hidden','true')
      const copy=el('span','lp-message-photo-copy')
      copy.append(el('strong','',pending?'Developing photo…':'Photo interrupted'),el('span','',pending?'Rendering the shot':message.photo.error||'Photo generation stopped.'))
      status.append(indicator,copy)
      if (!host.readOnlyDevice) {
        const action=pending?'stop':'retry',control=button(action==='stop'?'Stop':'Retry','lp-message-photo-control')
        control.type='button';control.setAttribute('aria-label',`${action==='stop'?'Stop':'Retry'} photo from ${message.senderName}`)
        control.onclick=()=>host.send('lumiphone:message_photo_control',{conversationId:conversation.id,messageId:message.id,action});status.append(control)
      }
      bubble.append(status)
    }
    const loved = !dating && !message.call && message.sender !== 'system' && host.lovedIds?.has?.(message.id)
    if (loved) {
      const reaction = el('span', 'lp-messages-love'); reaction.setAttribute('role', 'img'); reaction.setAttribute('aria-label', 'Loved')
      reaction.append(messageIcon('heart')); bubble.append(reaction)
    }
    if (!dating && conversation.kind === 'group') {
      const sender = bubble.querySelector('.lp-bubble-sender')
      if (sender && sender !== bubble.firstChild) bubble.prepend(sender)
    }
    if (!message.call && (message.generation || message.origin || !host.readOnlyDevice)) {
      const more = button('⋯', 'lp-message-more'); more.setAttribute('aria-label', 'Message actions')
      more.setAttribute('aria-haspopup', 'dialog')
      if (!dating) more.dataset.appearanceFocus = `bubble-${message.id}`
      more.addEventListener('click', () => {
        const tools = el('div', 'lp-bubble-tools')
        if (!dating) {
          const metadata = el('div', 'lp-messages-detail', bubble.title)
          metadata.dataset.detailFor = message.id
          tools.append(metadata)
        }
        const action = (label: string, run: () => void) => {
          const control = button(label, 'lp-bubble-action')
          control.onclick = () => { dismissMessageActions = undefined; sheet?.dismiss(); run() }
          tools.append(control)
          return control
        }
        if (!dating && message.sender !== 'system' && !host.readOnlyDevice) {
          if (host.toggleLove) {
            const love = action(loved ? 'Remove heart' : 'Love', () => host.toggleLove?.(conversation.id, message.id))
            love.classList.add('lp-messages-action'); love.prepend(messageIcon('heart'))
          }
          if (canCompose && message.text) {
            const reply = action('Reply', () => {
              const field = page.querySelector<HTMLTextAreaElement>('[data-pocket-composer]')!
              field.value = `“${message.sender === 'contact' ? cleanPhoneMessageText(message.text) : message.text}”\n${field.value}`
              field.dispatchEvent(new field.ownerDocument.defaultView!.Event('input', { bubbles: true }))
              field.focus({ preventScroll: true })
            })
            reply.classList.add('lp-messages-action'); reply.prepend(messageIcon('reply'))
          }
        }
        if (message.generation && !host.readOnlyDevice) {
          const retry = action('Retry message', () => host.send('lumiphone:retry_message', { conversationId: conversation.id, messageId: message.id }))
          retry.title = 'Retry'; retry.setAttribute('aria-label', `Retry message from ${message.senderName}`)
        }
        if (message.generation || message.origin) {
          const info = action('Generation info', () => host.showGenerationInfo(message))
          info.title = 'Generation info'; info.setAttribute('aria-label', 'Generation info')
        }
        if (!host.readOnlyDevice) {
          const remove = action('Delete message', () => host.send('lumiphone:delete', { kind: 'message', conversationId: conversation.id, id: message.id }))
          remove.title = 'Delete message'; remove.setAttribute('aria-label', 'Delete message'); remove.dataset.destructive = 'true'
        }
        const sheet = showPocketSheet(more, 'Message actions', tools, {
          onDismiss: () => { if (dismissMessageActions === sheet?.dismiss) dismissMessageActions = undefined },
        })
        dismissMessageActions = sheet?.dismiss
      })
      if (dating) bubble.appendChild(more)
      else {
        more.title = `Message actions · ${detail}`
        bubble.append(more)
        bubble.addEventListener('click', event => {
          if ((event.target as Element).closest('button,a,input,audio,summary,[role="button"],.lp-voice-message') || page.ownerDocument.getSelection()?.toString()) return
          more.click()
        })
      }
    }
    if (!message.call && conversation.kind === 'group' && direction !== 'outbound' && senderActor) {
      const row = el('div', 'lp-group-message')
      row.style.setProperty('--message-accent', resolvedAccent)
      row.dataset.continuation = String(continuesRun)
      const avatar = participantAvatar(senderActor, continuesRun)
      if (!continuesRun) {
        avatar.dataset.clickable = 'true'; avatar.tabIndex = 0; avatar.setAttribute('role', 'button')
        avatar.setAttribute('aria-label', `View ${senderActor.name}`)
        avatar.addEventListener('click', () => host.openActor(messageActorId))
        avatar.addEventListener('keydown', (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); host.openActor(messageActorId) } })
      }
      row.append(avatar, bubble)
      bubbles.appendChild(row)
      priorGroupSpeakerId = messageActorId
    } else {
      bubbles.appendChild(bubble)
      priorGroupSpeakerId = ''
    }
    if (!dating && !message.call && message.sender !== 'system' &&
        (message.status === 'failed' || message.status === 'pending' || (message === lastMessage && direction === 'outbound'))) {
      // Keep the message node adjacent to handoff, timeline and day boundaries.
      const receipt = el('span', 'lp-messages-receipt', message.status)
      receipt.dataset.status = message.status
      bubble.append(receipt)
    }
    const invite = message.eventSuggestion
    if (!host.readOnlyDevice && invite) {
      const event = host.state.events.find(event => event.id === (invite.scheduledEventId || invite.updateEventId))
      const activeEvent = event && !event.completed && !event.startedAt
      if (invite.status === 'pending' && latestInvites.get(inviteKey(invite)) === message.id && !seenInvites.has(invite.id) && eventSuggestionReady(invite) && (!invite.updateEventId || activeEvent)) {
        seenInvites.add(invite.id); pendingRows.push(eventStripe(message, conversation.id, host))
      } else if (invite.status === 'scheduled' && activeEvent && !seenEvents.has(event.id) && !updatingEvents.has(event.id)) {
        seenEvents.add(event.id)
        scheduledRows.push(eventStripe({ ...message, eventSuggestion: { ...invite, title: event.title, description: event.description, whenKind: event.whenKind, whenText: event.whenText, start: event.start, end: event.end, participantNames: event.participantNames || invite.participantNames } }, conversation.id, host))
      }
    }
    for (const relay of conversationRelays.filter((entry) => entry.sourceMessageId === message.id)) {
      bubbles.appendChild(handoffActivity(host, conversation, relay))
      renderedRelayIds.add(relay.id)
      priorBurstKey = ''; priorGroupSpeakerId = ''
    }
    if (sceneBoundary && conversation.messages[sceneBoundary.index].id === message.id) {
      const separator = daySeparator(sceneBoundary); delete separator.dataset.storyDay
      separator.dataset.eventBoundary = sceneBoundary.event.id; bubbles.append(separator)
      priorBurstKey = ''; priorGroupSpeakerId = ''
    }
  }
  for (const relay of conversationRelays.filter((entry) => !renderedRelayIds.has(entry.id))) bubbles.appendChild(handoffActivity(host, conversation, relay))
  const currentDayBoundary = previousMessage ? messageContinuityBoundary(host.state, previousMessage) : undefined
  if (currentDayBoundary) bubbles.append(daySeparator(currentDayBoundary))
  eventList.append(...pendingRows,...scheduledRows)
  if (eventList.childElementCount) { eventStrip.append(eventList); referenceSlot.append(eventStrip) }
  if (conversation.replyFailure && !busy && !host.readOnlyDevice) {
    const failure = conversation.replyFailure, card = el('aside', 'lp-reply-failure'); card.setAttribute('role', 'status')
    const retry = button('Retry reply', 'lp-button lp-button-quiet'); retry.disabled = !host.generationAvailable
    retry.onclick = () => { retry.disabled = true; if (failure.retryMessageId) host.send('lumiphone:retry_message', { conversationId: conversation.id, messageId: failure.retryMessageId }); else host.generateReply(conversation.id, failure.speakerActorId) }
    card.append(el('strong', '', failure.kind === 'length' ? 'Reply hit the output limit' : 'Reply interrupted'), el('p', '', failure.message), retry); bubbles.append(card)
  }
  if (busy?.phase === 'checking') {
    const checking = el('div', conversation.kind === 'group' ? 'lp-group-typing' : 'lp-conversation-status')
    checking.appendChild(el('span', '', conversation.kind === 'group' ? titleText : 'Checking for reply…'))
    if (conversation.kind === 'group') {
      const dots = el('span', 'lp-typing-dots'); dots.append(el('i'), el('i'), el('i')); checking.appendChild(dots)
    }
    checking.setAttribute('role', 'status')
    bubbles.appendChild(checking)
  } else if (busy) {
    const pending = el('div', conversation.kind === 'group' ? 'lp-group-typing' : 'lp-bubble lp-bubble-pending')
    const busyActor = resolvePocketActor(host.state, busy.speakerContactId)
    if (conversation.kind === 'group') pending.appendChild(el('span', '', `${busyActor?.name || 'Someone'} is typing…`))
    else pending.dataset.sender = 'contact'
    pending.setAttribute('role', 'status'); pending.setAttribute('aria-label', conversation.kind === 'group' ? `${busyActor?.name || 'Someone'} is typing` : 'Contact is typing')
    const dots = el('span', 'lp-typing-dots')
    dots.append(el('i'), el('i'), el('i'))
    pending.appendChild(dots)
    bubbles.appendChild(pending)
  }
  if (!replyBusy && (availability.state === 'arriving' || availability.state === 'paused' || conversation.pause)) {
    const reason = availability.state === 'local' ? LOCAL_COPY[availability.reason] : availability.state === 'arriving' ? 'is on the way.' : PAUSE_COPY[availability.state === 'paused' ? availability.reason : conversation.pause!.reason]
    const banner = el('div', availability.state === 'arriving' ? 'lp-conversation-status lp-arrival-status' : 'lp-conversation-status')
    banner.dataset.pauseReason = availability.state === 'local' ? availability.reason : availability.state === 'arriving' ? 'arriving' : availability.state === 'paused' ? availability.reason : conversation.pause!.reason
    banner.appendChild(el('span', '', `${directContact?.name || titleText} ${reason}`))
    if (availability.state === 'arriving' && directContact && !host.readOnlyDevice) {
      const activeArrivalRelay = conversationRelays.some((entry) => entry.kind === 'arrival' && entry.status === 'pending' && (entry.continuation.state === 'launching' || entry.continuation.state === 'accepted' || entry.continuation.state === 'started'))
      if (!activeArrivalRelay) {
        const continueButton = button('Continue to arrival', 'lp-handoff-action')
        continueButton.type = 'button'
        continueButton.addEventListener('click', () => host.continueArrival(conversation.id))
        banner.appendChild(continueButton)
      }
    }
    bubbles.appendChild(banner)
  }
  if (!conversation.messages.length && !conversation.replyFailure) bubbles.appendChild(host.empty('Say hello', 'This thread is private to this Pocket roleplay state.'))

  // Inspection and in-person threads can also be opened at a specific message.
  const reveal = () => {
    if (!page.isConnected || !bubbles.isConnected) return
    const targetId = host.scrollToMessageId === undefined ? host.selectedMessageId : host.scrollToMessageId
    const selected = targetId ? [...bubbles.querySelectorAll<HTMLElement>('[data-message-id]')].find(node => node.dataset.messageId === targetId) : undefined
    if (selected) centerMessageInThread(bubbles, selected)
    else if (!host.preserveThreadScroll && !bubbles.querySelector('[data-relay-id][data-focus]')) bubbles.scrollTop = bubbles.scrollHeight
  }
  if (!dating && !canCompose) requestAnimationFrame(reveal)

  if (host.readOnlyDevice) {
    const inspect = el('div', 'lp-conversation-status', `Viewing ${resolvePocketActor(host.state, host.deviceOwnerActorId)?.name || 'this actor'}'s Pocket · inspection mode`)
    page.append(bubbles, inspect)
    return page
  }

  if (availability.state === 'local' && !host.manualOverride) {
    const presence = el('div', 'lp-conversation-status', `${directContact?.name || titleText} ${LOCAL_COPY[availability.reason]}`)
    presence.dataset.currentPresence = 'true'; bubbles.append(presence)
    page.appendChild(bubbles)
    return page
  }

  const compose = el('form', 'lp-compose')
  const sparkle = replyBusy ? button('■', 'lp-button lp-button-icon lp-reply-stop') : scenePresent || conversation.pause
    ? button('⋯', 'lp-button lp-button-icon lp-manual-reply')
    : host.iconButton('sparkle', 'Generate one contact reply')
  const selectedGroupSpeaker = conversation.kind === 'group' && memberActorIds.includes(host.selectedGroupSpeakerId) ? host.selectedGroupSpeakerId : 'auto'
  const selectedGroupActor = selectedGroupSpeaker === 'auto' ? null : resolvePocketActor(host.state, selectedGroupSpeaker)
  const generationLabel = conversation.kind === 'group' ? selectedGroupActor ? `Generate one reply from ${selectedGroupActor.name}` : 'Generate the next natural group burst' : 'Generate one contact reply'
  sparkle.setAttribute('aria-label', scenePresent ? 'Manually generate a reply while contact is here' : conversation.pause ? 'Manually generate a reply in paused conversation' : generationLabel)
  sparkle.title = scenePresent ? 'Manual reply — this contact is currently with you' : conversation.pause ? 'Manual reply — conversation is paused' : generationLabel
  if (replyBusy) {
    sparkle.setAttribute('aria-label', 'Stop generating reply')
    sparkle.title = 'Stop generating reply'
  }
  sparkle.disabled = !host.generationAvailable && !replyBusy
  const speakerMenu = el('details', 'lp-speaker-menu')
  if (conversation.kind === 'group') {
    const summary = el('summary', '', selectedGroupActor ? `Next reply: ${selectedGroupActor.name}` : `${memberActorIds.length} participants · Auto speaker`)
    if (!dating) {
      summary.title = summary.textContent || 'Who replies?'
      summary.append(messageIcon('next'))
      summary.dataset.appearanceFocus = 'messages-speaker'
    }
    const sheet = el('div', 'lp-speaker-sheet')
    sheet.appendChild(el('strong', '', 'Who replies?'))
    const auto = button(`${selectedGroupSpeaker === 'auto' ? '✓ ' : ''}Auto`, 'lp-speaker-option')
    auto.setAttribute('aria-pressed', String(selectedGroupSpeaker === 'auto'))
    auto.addEventListener('click', () => { speakerMenu.open = false; host.selectGroupSpeaker(conversation.id, 'auto') })
    sheet.appendChild(auto)
    for (const actorId of memberActorIds) {
      const actor = resolvePocketActor(host.state, actorId)
      if (!actor) continue
      const option = button(`${selectedGroupSpeaker === actor.actorId ? '✓ ' : ''}${actor.name}`, 'lp-speaker-option')
      option.setAttribute('aria-pressed', String(selectedGroupSpeaker === actor.actorId))
      option.addEventListener('click', () => { speakerMenu.open = false; host.selectGroupSpeaker(conversation.id, actor.actorId) })
      sheet.appendChild(option)
    }
    speakerMenu.append(summary, sheet)
    if (!dating) {
      messageMenu(host, page, speakerMenu)
      sheet.addEventListener('click', () => summary.focus({ preventScroll: true }), { capture: true })
    }
  } else speakerMenu.hidden = true
  sparkle.addEventListener('click', () => replyBusy ? host.cancelReply(conversation.id) : host.generateReply(conversation.id, conversation.kind === 'group' ? selectedGroupSpeaker : counterpartIds[0]))
  const textarea = el('textarea', 'lp-textarea'); textarea.rows = 1; textarea.placeholder = 'Message…'; textarea.value = host.draft
  textarea.dataset.pocketComposer = conversation.id
  const resizeComposer = () => {
    textarea.style.height = 'auto'
    textarea.style.height = `${Math.min(textarea.scrollHeight, 112)}px`
    textarea.style.overflowY = textarea.scrollHeight > 112 ? 'auto' : 'hidden'
  }
  textarea.addEventListener('focus', () => host.composerState(conversation.id, true))
  textarea.addEventListener('input', () => { host.updateDraft(conversation.id, textarea.value); host.composerState(conversation.id, true); resizeComposer() })
  textarea.addEventListener('blur', () => host.composerState(conversation.id, false))
  const submit = host.iconButton('send', 'Send message')
  submit.type = 'submit'
  textarea.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' || event.shiftKey || event.isComposing) return
    event.preventDefault()
    compose.requestSubmit()
  })
  textarea.setAttribute('aria-label', 'Message')
  const inputShell = el('div', 'lp-compose-input')
  if (host.attach) {
    const attach=button('','lp-compose-attach');attach.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';attach.type='button';attach.setAttribute('aria-label','Attach to message');attach.title='Attach to conversation';attach.setAttribute('aria-haspopup','menu');attach.setAttribute('aria-expanded','false')
    if (!dating) attach.classList.add('lp-messages-attach')
    attach.onclick=()=>host.attach!(conversation.id);inputShell.append(attach)
  }
  if (!dating) {
    compose.classList.add('lp-messages-composer')
    sparkle.classList.add('lp-messages-generate'); submit.classList.add('lp-messages-send')
    submit.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M12 20V4m-7 7 7-7 7 7"/></svg>'
    submit.disabled = !textarea.value.trim()
    textarea.addEventListener('input', () => { submit.disabled = !textarea.value.trim() })
    const bar = el('div', 'lp-messages-inputbar')
    bar.append(textarea, submit); inputShell.append(bar)
  } else inputShell.append(textarea, submit)
  compose.append(sparkle, inputShell)
  compose.addEventListener('submit', (event) => {
    event.preventDefault()
    const message = inputValue(textarea)
    if (!message) return
    host.send('lumiphone:action', { action: 'message', payload: { conversationId: conversation.id, text: message, sender: 'persona', explicitRemoteOverride: host.manualOverride } })
    textarea.value = ''
    if (!dating) submit.disabled = true
    host.updateDraft(conversation.id, '')
    resizeComposer()
  })
  const composerStack = el('div', 'lp-compose-stack')
  if(host.stickerTray?.nodeType===1)composerStack.append(host.stickerTray)
  if (conversation.kind === 'group') composerStack.appendChild(speakerMenu)
  composerStack.appendChild(compose)
  page.append(bubbles, composerStack)
  requestAnimationFrame(() => {
    if (!page.isConnected || !bubbles.isConnected) return
    resizeComposer()
    reveal()
  })
  return page
}
