import type { PhoneNote } from '../../types.js'
import { button, el, formatDate } from '../shared.js'
import { showPocketSheet, type PocketSheet } from '../components/ui.js'

export type NoteDraft = Pick<PhoneNote, 'title' | 'body' | 'mood' | 'pinned'>
export interface JournalSession {
  drafts: Map<string, NoteDraft>
  query: string
  filter: 'All' | 'Pinned' | 'Private'
  scrollTop: number
  pending?: string
  error?: string
}
interface JournalHost {
  notes: PhoneNote[]
  selected: string
  ui: JournalSession
  back(): void
  open(id: string): void
  save(draft: NoteDraft): void
  remove(): void
  onCleanup(dispose: () => void): void
}
const paths = {
  back: 'M15 5l-7 7 7 7', filter: 'M3 6h18M6 12h12m-9 6h6',
  compose: 'M12 5H6a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-6M19 3a1.8 1.8 0 0 1 2.5 2.5L12 15l-4 1 1-4Z',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6',
  pin: 'm14 3 7 7-3 1-4 4-1 4-8-8 4-1 4-4zM9 15l-6 6',
  lock: 'M7 10h10q2 0 2 2v7q0 2-2 2H7q-2 0-2-2v-7q0-2 2-2M8 10V7a4 4 0 1 1 8 0v3',
  trash: 'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
}
function glyph(name: keyof typeof paths) {
  const node = el('span', 'lp-note-glyph')
  node.setAttribute('aria-hidden', 'true')
  node.innerHTML = `<svg viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`
  return node
}
function action(name: keyof typeof paths, label: string, run: () => void) {
  const control = button('', 'lp-note-action')
  control.setAttribute('aria-label', label); control.title = label
  control.append(glyph(name)); control.onclick = run
  return control
}
function list(host: JournalHost, page: HTMLElement, nav: HTMLElement) {
  const { ui, notes } = host
  const title = el('h1', 'lp-nav-title', 'Notes')
  const list = el('div', 'lp-content lp-journal-list')
  const search = el('input'); search.type = 'search'; search.value = ui.query
  search.placeholder = 'Search notes'; search.setAttribute('aria-label', search.placeholder); search.dataset.appearanceFocus = 'notes-search'
  const field = el('label', 'lp-note-search'); field.append(glyph('search'), search)
  const dock = el('div', 'lp-note-dock')
  dock.append(field, action('compose', 'New note', () => host.open('__new__')))
  const sorted = [...notes].sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt))
  const count = el('span', 'lp-note-count'); count.setAttribute('role', 'status')
  const filter = action('filter', 'Filter notes', () => {
    const choices = el('div', 'lp-sheet-actions')
    for (const name of ['All', 'Pinned', 'Private'] as const) {
      const choice = button(name); choice.setAttribute('aria-pressed', String(ui.filter === name))
      choice.onclick = () => { ui.filter = name; sheet?.dismiss(); refresh() }
      choices.append(choice)
    }
    sheet = showPocketSheet(filter, 'Show notes', choices, { onDismiss: () => { sheet = undefined } })
  })
  let sheet: PocketSheet | undefined
  filter.setAttribute('aria-haspopup', 'dialog')
  nav.append(title, filter)
  const back = action('back', '‹ Back', host.back); back.classList.add('lp-nav-action'); nav.prepend(back)
  page.append(list, dock, count)
  function refresh(restore = false) {
    const query = ui.query.trim().toLocaleLowerCase()
    title.textContent = ui.filter === 'All' ? 'Notes' : ui.filter
    filter.setAttribute('aria-pressed', String(ui.filter !== 'All'))
    list.replaceChildren()
    let total = 0
    for (const pinned of [true, false]) {
      const label = pinned ? 'Pinned' : 'Private'
      if (ui.filter !== 'All' && ui.filter !== label) continue
      const group = el('section', 'lp-note-group'), rows = el('div', 'lp-note-rows')
      const heading = el('h2', '', label); heading.prepend(glyph(pinned ? 'pin' : 'lock'))
      function row(id: string, saved?: PhoneNote) {
        const draft = ui.drafts.get(id), note = draft || saved
        if (!note || (saved || note).pinned !== pinned) return
        const author = saved?.author === 'user' ? 'You' : saved?.author
        if (query && ![note.title, note.body, note.mood, author].some(s => s?.toLocaleLowerCase().includes(query))) return
        const card = button('', 'lp-note-card')
        card.dataset.clickable = 'true'; card.dataset.pinned = String(pinned)
        card.title = note.title || 'Untitled note'
        card.append(el('strong', 'lp-title', card.title), el('span', 'lp-note-preview', note.body || 'Empty note'),
          el('span', 'lp-note-meta', [draft && 'Draft', saved && formatDate(saved.updatedAt), author, note.mood].filter(Boolean).join(' · ')))
        card.onclick = () => { ui.scrollTop = list.scrollTop; host.open(id) }
        rows.append(card); total++
      }
      row('__new__')
      for (const note of sorted) row(note.id, note)
      if (rows.childElementCount) { group.append(heading, rows); list.append(group) }
    }
    count.textContent = `${total} ${total === 1 ? 'note' : 'notes'}`
    if (!total) {
      const empty = el('div', 'lp-note-empty')
      const filtered = query || ui.filter !== 'All'
      empty.append(el('strong', '', filtered ? 'No matching notes' : 'The journal is blank'))
      const reset = button(filtered ? 'Show all notes' : 'Write your first note', 'lp-note-link')
      reset.onclick = () => {
        if (!filtered) return host.open('__new__')
        search.value = ui.query = ''; ui.filter = 'All'; refresh(); search.focus()
      }
      empty.append(reset); list.append(empty)
    }
    if (!restore) list.scrollTop = ui.scrollTop = 0
  }
  refresh(true)
  search.oninput = () => { ui.query = search.value; refresh() }
  search.onkeydown = event => { if (event.key === 'Escape' && search.value) event.stopPropagation() }
  list.onscroll = () => { if (page.isConnected) ui.scrollTop = list.scrollTop }
  if (ui.scrollTop) requestAnimationFrame(() => { if (page.isConnected) list.scrollTop = ui.scrollTop })
  host.onCleanup(() => sheet?.dismiss())
}

function editor(host: JournalHost, page: HTMLElement, nav: HTMLElement, note?: PhoneNote) {
  const { ui, selected } = host
  const initial = ui.drafts.get(selected) || note
  const pending = ui.pending === selected
  const content = el('div', 'lp-content lp-note-editor')
  const title = el('textarea', 'lp-note-title'); title.value = initial?.title || ''; title.maxLength = 180; title.rows = 1
  title.onkeydown = event => { if (event.key === 'Enter' && !event.isComposing) { event.preventDefault(); body.focus() } }
  const body = el('textarea', 'lp-note-body'); body.value = initial?.body || ''; body.maxLength = 40_000
  const mood = el('input', 'lp-note-mood'); mood.value = initial?.mood || ''; mood.maxLength = 80
  const pin = el('input'); pin.type = 'checkbox'; pin.checked = !!initial?.pinned; pin.setAttribute('role', 'switch')
  const pinRow = el('label', 'lp-note-pin', 'Pin for model memory'); pinRow.append(pin)
  const pinButton = action('pin', 'Pin note', () => pin.click())
  const privacy = el('span')
  const about = el('div', 'lp-note-meta')
  about.append(note ? `${formatDate(note.updatedAt, true)} · ${note.author === 'user' ? 'You' : note.author} · ` : 'New note · ', privacy)
  const status = el('span', 'lp-note-status'); status.setAttribute('role', 'status')
  const save = button('Save', 'lp-nav-action lp-note-save')
  const value = (): NoteDraft => ({ title: title.value, body: body.value, mood: mood.value, pinned: pin.checked })
  const sync = () => {
    pinButton.setAttribute('aria-pressed', String(pin.checked))
    privacy.textContent = pin.checked ? 'Model memory' : 'Private'
    status.textContent = pending ? 'Updating…' : ui.error || (ui.drafts.has(selected) ? 'Unsaved draft' : 'Journal entry')
    save.disabled = !!ui.pending || !(title.value.trim() || body.value.trim()) || !ui.drafts.has(selected)
  }
  for (const [field, label] of [[title, 'Title'], [body, 'Journal entry'], [mood, 'Mood or tag']] as const) {
    field.placeholder = label; field.setAttribute('aria-label', label); field.readOnly = pending
    field.dataset.appearanceFocus = field.className
  }
  body.placeholder = 'Write a memory, thought, or journal entry…'
  pin.disabled = pinButton.disabled = pending
  content.oninput = () => {
    ui.error = ''
    const draft = value()
    if (draft.title === (note?.title || '') && draft.body === (note?.body || '') && draft.mood === (note?.mood || '') && draft.pinned === !!note?.pinned) ui.drafts.delete(selected)
    else ui.drafts.set(selected, draft)
    sync()
  }
  save.onclick = () => { if (!save.disabled) host.save(value()) }
  page.addEventListener('keydown', event => {
    if (!event.isComposing && (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') { event.preventDefault(); save.click() }
  })
  const back = action('back', '‹ Back', host.back); back.classList.add('lp-nav-action')
  nav.append(back, pinButton, save)
  content.append(about, title, body, mood, pinRow)
  const footer = el('div', 'lp-note-dock')
  let sheet: PocketSheet | undefined
  const remove = action('trash', note ? 'Delete note' : 'Discard draft', () => {
    const confirm = button(note ? 'Delete' : 'Discard', 'lp-button lp-button-destructive')
    confirm.onclick = () => {
      sheet?.dismiss()
      if (note) host.remove()
      else { ui.drafts.delete(selected); host.back() }
    }
    sheet = showPocketSheet(remove, note ? 'Delete note?' : 'Discard draft?', confirm, { closeLabel: 'Cancel', onDismiss: () => { sheet = undefined } })
  })
  remove.disabled = !!ui.pending
  footer.append(remove, status)
  if (note) footer.append(action('compose', 'New note', () => host.open('__new__')))
  page.append(content, footer); sync()
  host.onCleanup(() => sheet?.dismiss())
}

export function renderNotes(host: JournalHost) {
  const page = el('div', 'lp-page lp-journal'), nav = el('header', 'lp-nav')
  page.append(nav)
  const note = host.notes.find(item => item.id === host.selected)
  if (note || host.selected === '__new__') editor(host, page, nav, note)
  else list(host, page, nav)
  return page
}
