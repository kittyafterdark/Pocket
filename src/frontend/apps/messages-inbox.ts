import { listPocketActors, resolvePocketActor } from '../../domain/actors.js'
import { cleanPhoneMessageText } from '../../backend/narrative-content.js'
import { conversationTitleForDevice, conversationUnreadForDevice, conversationVisibleOnDevice, counterpartActorIds, deviceActorName } from '../../domain/device.js'
import type { PhoneMessage, PocketConversation } from '../../types.js'
import { avatarColor, showPocketSheet } from '../components/ui.js'
import { button, el, formatTime } from '../shared.js'
import type { MessagesViewHost } from './messages.js'

const paths = {
  back: 'M15 4l-8 8 8 8', next: 'M9 5l7 7-7 7',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6',
  filter: 'M3 6h18M6 12h12M10 18h4',
  write: 'M12 5H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7M10 14l1-4 8-8 3 3-8 8-4 1Z',
  heart: 'M12 21 3.5 12.5C-2 6.5 6 0 12 6.5 18 0 26 6.5 20.5 12.5Z',
  reply: 'M10 5 2 12l8 7v-5c6 0 9 1 12 5-1-7-5-10-12-10Z',
}
export function messageIcon(name: keyof typeof paths) {
  const icon = el('span', 'lp-messages-icon')
  icon.setAttribute('aria-hidden', 'true')
  icon.innerHTML = `<svg viewBox="0 0 24 24" fill="${name === 'heart' ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`
  return icon
}

export function messagePortrait(host: MessagesViewHost, conversation: PocketConversation) {
  const members = counterpartActorIds(host.state, conversation, host.deviceOwnerActorId)
  const portrait = el('span', 'lp-messages-portrait')
  portrait.setAttribute('aria-hidden', 'true')
  for (const id of members.slice(0, 3)) {
    const actor = resolvePocketActor(host.state, id)
    const face = el('span', 'lp-messages-face', deviceActorName(host.state, id).slice(0, 1).toUpperCase())
    face.style.backgroundColor = avatarColor(id)
    if (actor?.avatarUrl) {
      const image = el('img'), focus = actor.contact?.avatarFocus
      image.src = actor.avatarUrl; image.alt = ''; image.style.objectPosition = `${focus?.x ?? 50}% ${focus?.y ?? 50}%`
      face.replaceChildren(image)
    }
    portrait.append(face)
  }
  if (!members.length) portrait.textContent = conversation.title.slice(0, 1).toUpperCase()
  return portrait
}

/** Native disclosures keep ordinary button semantics and Tab order. */
export function messageMenu(host: MessagesViewHost, page: HTMLElement, menu: HTMLDetailsElement) {
  const toggle = menu.querySelector('summary')!
  const outside = (event: Event) => { if (menu.open && !menu.contains(event.target as Node)) menu.open = false }
  const root = host.onCleanup ? page.ownerDocument : page
  root.addEventListener('pointerdown', outside)
  root.addEventListener('focusin', outside)
  host.onCleanup?.(() => {
    root.removeEventListener('pointerdown', outside)
    root.removeEventListener('focusin', outside)
  })
  menu.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.open) {
      event.preventDefault(); event.stopPropagation(); menu.open = false; toggle.focus({ preventScroll: true })
      return
    }
    if (!['ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) return
    const options = [...menu.querySelectorAll<HTMLButtonElement>('button:enabled')]
    if (!options.length) return
    event.preventDefault(); menu.open = true
    const index = options.indexOf(event.target as HTMLButtonElement)
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? -1 : event.key === 'ArrowDown' ? index + 1 : Math.max(0, index) - 1
    options.at(next % options.length)?.focus()
  })
}

export function visibleChats(host: MessagesViewHost) {
  return host.state.conversations.filter(chat => chat.channel !== 'dating' && conversationVisibleOnDevice(host.state, chat, host.deviceOwnerActorId))
}

export function changePin(host: MessagesViewHost, chat: PocketConversation, anchor: HTMLElement) {
  const pins = visibleChats(host).filter(item => host.pinnedIds?.includes(item.id))
  if (pins.length < 3 || pins.includes(chat)) { host.togglePin?.(chat.id); return }
  const body = el('div', 'lp-sheet-actions')
  body.append(el('p', 'lp-copy', 'Choose a conversation to unpin.'))
  for (const pin of pins) {
    const action = button(conversationTitleForDevice(host.state, pin, host.deviceOwnerActorId))
    action.onclick = () => { sheet?.dismiss(); host.togglePin?.(chat.id, pin.id) }
    body.append(action)
  }
  const sheet = showPocketSheet(anchor, 'Replace a pin', body)
  host.onCleanup?.(() => sheet?.dismiss())
}

function preview(message: PhoneMessage) {
  if (message.format === 'voice') return 'Voice message'
  if (message.sticker) return message.sticker.caption || message.sticker.description || 'Sticker'
  const text = message.sender === 'contact' ? cleanPhoneMessageText(message.text) : message.text
  return text || (message.imageUrl ? 'Photo' : message.spotifyShare ? 'Music' : message.sharedCapture ? 'Shared capture' : '')
}

export function messagesInbox(host: MessagesViewHost) {
  const inbox: NonNullable<MessagesViewHost['inbox']> = host.inbox ?? { query: '', filter: 'All', scrollTop: 0 }
  const selecting = !!host.selectionMode && !host.readOnlyDevice
  const chats = visibleChats(host).sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt))
  const page = el('div', 'lp-messages-inbox')
  const nav = el('header', 'lp-nav lp-messages-head')
  const heading = el('h1', 'lp-nav-title')
  const list = el('div', 'lp-conversation-list lp-messages-list')
  const dock = el('div', 'lp-messages-dock')
  const count = el('span', 'lp-visually-hidden'); count.setAttribute('role', 'status')
  nav.append(heading); page.append(nav, list, dock, count)
  if (host.readOnlyDevice) {
    const back = button('', 'lp-messages-circle'); back.setAttribute('aria-label', '‹ Back')
    back.append(messageIcon('back')); back.onclick = () => host.back(); nav.prepend(back)
  }
  const newChat = () => host.selectConversation('', 'new-group')
  const rows = chats.map((chat, index) => {
    const name = conversationTitleForDevice(host.state, chat, host.deviceOwnerActorId)
    const unread = conversationUnreadForDevice(host.state, chat, host.deviceOwnerActorId)
    const last = chat.messages.at(-1)
    const snippet = chat.replyFailure ? 'Reply interrupted · retry in chat' : last ?
      (chat.kind === 'group' && last.sender === 'contact' ? `${last.senderName}: ` : '') + preview(last) : 'No messages yet'
    const row = selecting ? el('label', 'lp-conversation-row lp-conversation-select') : button('', 'lp-conversation-row')
    row.dataset.conversationId = chat.id
    const marker = el('span', 'lp-messages-marker')
    if (unread) marker.title = `${unread} unread`
    if (selecting) {
      const check = el('input'); check.type = 'checkbox'; check.checked = !!host.selectedConversationIds?.has(chat.id)
      check.disabled = !!host.deletingConversations; check.setAttribute('aria-label', `Select ${name}`)
      check.dataset.appearanceFocus = `message-select-${index}`
      check.onchange = () => host.toggleConversationSelection?.(chat.id); marker.append(check)
    } else {
      row.dataset.clickable = 'true'; row.setAttribute('role', 'button')
      row.setAttribute('aria-label', `${name}${unread ? `, ${unread} unread` : ''}: ${snippet}`)
      row.title = name
      row.onclick = () => { inbox.scrollTop = list.scrollTop; host.selectConversation(chat.id) }
      if (unread) marker.append(el('span', 'lp-messages-dot'))
    }
    const summary = el('span', 'lp-messages-summary'), line = el('span', 'lp-messages-line')
    const stamp = el('time', '', last ? formatTime(last.createdAt) : '')
    if (last) stamp.dateTime = last.createdAt
    line.append(el('strong', '', name), stamp, messageIcon('next'))
    summary.append(line, el('span', 'lp-messages-preview', snippet))
    row.append(marker, messagePortrait(host, chat), summary)
    return { chat, row, name: name.toLocaleLowerCase(), unread }
  })
  const pins = el('div', 'lp-messages-pins')
  const empty = chats.length ? host.empty('No results', 'Try another search or filter.') : host.empty('No conversations yet', host.readOnlyDevice ? 'There are no conversations on this device.' : 'Start a chat with one of your contacts.')
  if (chats.length) {
    const clear = button('Show all conversations', 'lp-button lp-button-quiet')
    clear.onclick = () => {
      inbox.filter = 'All'
      const search = dock.querySelector('input')!
      search.value = inbox.query = ''; list.scrollTop = inbox.scrollTop = 0
      refresh(); search.focus({ preventScroll: true })
    }
    empty.append(clear)
  }
  if (!chats.length && !host.readOnlyDevice) {
    const start = button('Start a chat', 'lp-button lp-button-primary'); start.onclick = newChat; empty.append(start)
  }
  list.append(pins, ...rows.map(entry => entry.row), empty)
  const filter = el('details', 'lp-messages-menu'), trigger = el('summary', 'lp-messages-circle')
  trigger.dataset.appearanceFocus = 'messages-filter'
  const choices = el('div', 'lp-conversation-menu-sheet')
  function refresh() {
    const query = selecting ? '' : inbox.query.trim().toLocaleLowerCase()
    const mode = selecting ? 'All' : inbox.filter
    const pinned = !selecting && !query && mode === 'All' && host.pinnedIds?.length ? host.pinnedIds : undefined
    trigger.dataset.active = String(mode !== 'All')
    for (const option of choices.querySelectorAll('button')) option.setAttribute('aria-pressed', String(option.textContent === mode))
    if (!selecting) heading.textContent = mode === 'All' ? 'Messages' : mode
    let found = 0
    for (const { chat, row, name, unread } of rows) {
      row.hidden = (mode === 'Unread' && !unread) || (mode === 'Groups' && chat.kind !== 'group') ||
        (!!query && !name.includes(query) && !chat.messages.some(m => m.text.toLocaleLowerCase().includes(query) || m.sticker?.caption?.toLocaleLowerCase().includes(query)))
      if (!row.hidden) found++
      const pin = !!pinned?.includes(chat.id)
      row.classList.toggle('lp-messages-pin', pin)
      if (pin && row.parentNode !== pins) pins.append(row)
    }
    if (!pinned && pins.childElementCount) {
      for (const { row } of rows) list.insertBefore(row, empty)
    }
    empty.hidden = found !== 0
    count.textContent = `${found} conversation${found === 1 ? '' : 's'}`
  }
  if (selecting) {
    const selected = chats.filter(chat => host.selectedConversationIds?.has(chat.id)).map(chat => chat.id)
    heading.textContent = `${selected.length} selected`
    heading.setAttribute('aria-live', 'polite')
    const cancel = button('Cancel', 'lp-messages-pill'); cancel.onclick = () => host.setSelectionMode?.(false); nav.append(cancel)
    const all = button('Select all', 'lp-messages-pill'); all.disabled = !chats.length || !!host.deletingConversations
    all.onclick = () => host.selectAllConversations?.(chats.map(chat => chat.id))
    const remove = button(`Delete selected (${selected.length})`, 'lp-messages-pill lp-button-destructive')
    remove.disabled = !selected.length || !!host.deletingConversations
    remove.onclick = () => host.deleteConversations?.(selected, remove)
    dock.classList.add('lp-conversation-selection-tools'); dock.append(all, remove)
  } else {
    trigger.setAttribute('aria-label', 'Filter messages'); trigger.append(messageIcon('filter'))
    for (const mode of ['All', 'Unread', 'Groups'] as const) {
      const option = button(mode, 'lp-conversation-menu-action')
      option.onclick = () => { inbox.filter = mode; list.scrollTop = inbox.scrollTop = 0; refresh(); filter.open = false; trigger.focus() }
      choices.append(option)
    }
    filter.append(trigger, choices); nav.append(filter); messageMenu(host, page, filter)
    const search = el('input'); search.type = 'search'; search.value = inbox.query; search.placeholder = 'Search messages'
    search.setAttribute('aria-label', search.placeholder); search.dataset.appearanceFocus = 'messages-search'
    search.onkeydown = event => { if (event.key === 'Escape' && search.value) event.stopPropagation() }
    search.oninput = () => { inbox.query = search.value; list.scrollTop = inbox.scrollTop = 0; refresh() }
    const field = el('label', 'lp-messages-search'); field.append(messageIcon('search'), search); dock.append(field)
    if (!host.readOnlyDevice) {
      const menu = el('details', 'lp-conversation-menu lp-inbox-actions lp-messages-menu')
      const toggle = el('summary', 'lp-messages-circle', '⋯'); toggle.setAttribute('aria-label', 'Messages actions')
      const actions = el('div', 'lp-conversation-menu-sheet')
      const action = (label: string, run: () => void) => {
        const control = button(label, 'lp-conversation-menu-action')
        control.onclick = () => { menu.open = false; run() }; actions.append(control); return control
      }
      action('New chat', newChat)
      action('New group', () => host.selectConversation('', 'group-editor')).disabled = listPocketActors(host.state).length < 2
      if (host.setSelectionMode) action('Select chats', () => {
        inbox.query = ''; inbox.filter = 'All'; inbox.scrollTop = 0; host.setSelectionMode?.(true)
      }).disabled = !chats.length || !!host.deletingConversations
      action('‹ Back', () => host.back())
      menu.append(toggle, actions); nav.append(menu); messageMenu(host, page, menu)
      const compose = button('', 'lp-messages-circle'); compose.setAttribute('aria-label', 'New message')
      compose.append(messageIcon('write')); compose.onclick = newChat; dock.append(compose)
    }
  }
  refresh()
  list.onscroll = () => { if (page.isConnected) inbox.scrollTop = list.scrollTop }
  if (inbox.scrollTop) requestAnimationFrame(() => { if (page.isConnected) list.scrollTop = inbox.scrollTop })
  return page
}
