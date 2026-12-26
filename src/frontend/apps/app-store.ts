import { LAUNCHER_APPS, POCKET_SYSTEM_APPS, pocketInstalledApps } from '../../domain/launcher.js'
import type { LauncherApp, LauncherLayout } from '../../domain/launcher.js'
import { launcherIcon } from '../components/launcher-icons.js'
import { storeBanner } from '../components/store-banners.js'
import { button, el, requestId } from '../shared.js'

type Listing = Exclude<LauncherApp, 'appstore'>
export interface AppStoreSession {
  query?: string
  filter?: 'all' | 'installed' | 'available'
  pending?: boolean
  error?: string
  focusApp?: LauncherApp
  actionFocus?: string
  scrollTop?: number
  rails?: Record<string, number>
  retainedApps?: LauncherApp[]
  listing?: Listing
  listingTop?: number
  returnFocus?: string
}
interface AppStoreHost {
  layout: LauncherLayout
  ui: AppStoreSession
  page(): { page: HTMLDivElement; content: HTMLDivElement }
  open(app: LauncherApp): void
  back?(): void
  install(app: LauncherApp, installed: boolean, focusKey?: string): void
  onCleanup?(cleanup: () => void): void
}
const POCKET_APP_DESCRIPTIONS: Record<Exclude<LauncherApp, 'appstore'>, [string, string]> = {
  bank:['For life’s little expenses','A fictional wallet with currencies, transactions, loans and bills.'],
  birthdays:['A little reason to celebrate','Keep birthdays, find dates in saved contact briefs, and add celebrations to Timeline.'],
  browser:['A window into your world','Fictional pages, tabs, bookmarks and playful quizzes generated for your scene.'],
  maps:['Somewhere new to go','Discover fictional places, save favourites and make plans.'],
  twitch:['Your corner of the internet','Watch fictional streams or go live, chat and send gifts from your Pocket wallet.'],
  stickers:['Say it with a little sticker','Upload, generate and collect stickers to send in Pocket conversations.'],
  dating:['Find a little chemistry','Discover people, build profiles and connections, and make plans in your fictional world.'],
  spotify:['Send a song','Share your current Spotify track and selected lyrics through SpotifyControls.'],
  sharing:['Show a little context','Preview and share selected Pocket excerpts and photo descriptions with a conversation.'],
  twitter: ['A little bird told you', 'Quick posts, replies, quotes, and voices from across your world.'],
  discord: ['Find your people', 'Your own servers, channels, and conversations with the community.'],
  instagram: ['Little moments, shared', 'Photos, captions, and comments from your cast and beyond.'],
  tumblr: ['Your very own corner', 'Text posts, tags, art, and reblog trails. Make a little noise.'],
  messages: ['Stay in touch', 'Direct messages, group chats, and voice messages.'],
  contacts: ['Your people', 'Keep your cast and their details close.'],
  camera: ['Capture the moment', 'Turn a moment in your story into a picture.'],
  gallery: ['Little memories', 'Your photos, character images, and wallpapers.'],
  notes: ['Keep a little note', 'A private journal, or memories to share with the story.'],
  weather: ['A world outside', 'The weather where your story takes place.'],
  calendar: ['Make some plans', 'Story time, invitations, and what happens next.'],
  trackers: ['Watch things change', 'Health, relationships, countdowns, and your own trackers.'],
  settings: ['Make it yours', 'Themes, wallpapers, connections, and Pocket preferences.'],
}

function category(app: Listing) {
  if (['instagram', 'discord', 'twitter', 'tumblr', 'dating', 'twitch', 'messages'].includes(app)) return 'Social'
  return ['camera', 'gallery', 'stickers', 'sharing'].includes(app) ? 'Creative' : 'Everyday'
}
const catalog = LAUNCHER_APPS.filter(meta => meta.app !== 'appstore')
const labels = new Map(catalog.map(meta => [meta.app, meta.label]))
function appIcon(app: Listing) {
  const icon = el('span', `lp-store-app-icon lp-icon-${app}`)
  icon.append(launcherIcon(app))
  return icon
}
function glyph(shape: 'grid' | 'back' | 'next' | 'close') {
  const paths = {
    grid: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
    back: '<path d="M15 5l-7 7 7 7"/>', next: '<path d="M9 5l7 7-7 7"/>', close: '<path d="M6 6l12 12M6 18 18 6"/>',
  }
  return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2">${paths[shape]}</svg>`
}

const storeViews = new WeakMap<HTMLElement, { update(layout: LauncherLayout): void; back(): boolean }>()
/** Patch the mounted Store without replacing scroll containers or focused actions. */
export function updateAppStore(page: HTMLDivElement, layout: LauncherLayout): boolean {
  const view = storeViews.get(page)
  if (!view) return false
  view.update(layout)
  return true
}
export function backAppStore(page: HTMLElement | null): boolean {
  return page ? storeViews.get(page)?.back() ?? false : false
}

export function renderAppStore(host: AppStoreHost): HTMLDivElement {
  const { page, content } = host.page(), { ui } = host
  let installed = new Set(pocketInstalledApps(host.layout))
  page.classList.add('lp-store-page')
  content.classList.add('lp-store')
  const nav = page.querySelector<HTMLElement>('.lp-nav') || el('header', 'lp-nav')
  const backButton = button('', 'lp-nav-action')
  const heading = el('div', 'lp-nav-title', 'App Store'), manage = button('', 'lp-nav-action')
  heading.setAttribute('role', 'heading'); heading.setAttribute('aria-level', '1')
  backButton.innerHTML = glyph('back'); manage.innerHTML = glyph('grid')
  manage.setAttribute('aria-label', 'Manage installed apps'); manage.setAttribute('aria-haspopup', 'dialog')
  nav.replaceChildren(backButton, heading, manage)
  if (!nav.parentElement) page.append(nav)
  const searchLabel = el('label', 'lp-store-search'), search = el('input', 'lp-input')
  const searchIcon = el('span', 'lp-store-search-icon'); searchIcon.setAttribute('aria-hidden', 'true')
  searchIcon.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>'
  searchLabel.append(el('span', 'lp-sr-only', 'Search Pocket apps'), searchIcon, search)
  search.type = 'search'; search.placeholder = 'Search Pocket apps'; search.value = ui.query || ''; search.dataset.storeFocus = 'search'; search.disabled = Boolean(ui.pending)
  content.append(searchLabel)
  const error = el('p', 'lp-store-error'); error.setAttribute('role', 'alert')
  const dismissError = button('', 'lp-store-dismiss'); dismissError.setAttribute('aria-label', 'Dismiss error'); dismissError.innerHTML = glyph('close')
  const notice = el('div', 'lp-store-notice'); notice.append(error, dismissError); nav.append(notice)
  dismissError.onclick = () => {
    ui.error = undefined; notice.hidden = true
    const retry = [...content.querySelectorAll<HTMLElement>('[data-store-focus]')].find(node => node.dataset.storeFocus === ui.actionFocus && !node.closest('[hidden]'))
    ;(retry || manage).focus({ preventScroll: true })
  }
  const status = el('span', 'lp-sr-only'); status.setAttribute('role', 'status'); nav.append(status)
  const overview = el('div', 'lp-store-overview'), detail = el('section', 'lp-store-detail')
  content.append(overview, detail)
  const filters = el('div', 'lp-store-filters'); filters.setAttribute('role', 'group'); filters.setAttribute('aria-label', 'Filter Pocket apps')
  const discovery = el('div', 'lp-store-discovery')
  overview.append(filters, discovery)
  const rails: Array<{ node: HTMLDivElement; key: string; update(): void }> = []
  let scrollRestored = false
  const collection = (title: string, key: string, parent: HTMLElement) => {
    const section = el('section', 'lp-store-collection'), heading = el('div', 'lp-store-section-heading'), label = el('h2', '', title), controls = el('div', 'lp-store-rail-controls')
    const rail = el('div', `lp-store-rail lp-store-rail-${key}`), id = requestId('store_rail')
    label.id = id + '_label'; section.setAttribute('aria-labelledby', label.id)
    rail.id = id; rail.tabIndex = 0; rail.setAttribute('role', 'region'); rail.setAttribute('aria-label', `${title} app cards`); rail.dataset.storeFocus = `rail:${key}`
    const previous = button('', 'lp-store-rail-control'), next = button('', 'lp-store-rail-control')
    previous.innerHTML = glyph('back'); next.innerHTML = glyph('next')
    for (const [control, direction] of [[previous, 'Previous'], [next, 'Next']] as const) { control.setAttribute('aria-label', `${direction} ${title.toLowerCase()} apps`); control.setAttribute('aria-controls', id); control.dataset.storeFocus = `${key}:${direction}`; control.disabled = Boolean(ui.pending) }
    previous.disabled = true
    const update = () => { previous.disabled = Boolean(ui.pending) || rail.scrollLeft < 1; next.disabled = Boolean(ui.pending) || (rail.clientWidth > 0 && rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 1) }
    const move = (amount: number) => {
      const reduce = rail.ownerDocument.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      if (rail.scrollBy) rail.scrollBy({ left: amount, behavior: reduce ? 'instant' : 'smooth' }); else rail.scrollLeft += amount
    }
    const step = () => (rail.children[1] as HTMLElement).offsetLeft - (rail.children[0] as HTMLElement).offsetLeft
    previous.onclick = () => move(-step()); next.onclick = () => move(step())
    rail.onscroll = () => {
      if (!rail.isConnected || !scrollRestored || discovery.hidden || overview.hidden) return
      ui.rails ||= {}; ui.rails[key] = rail.scrollLeft; update()
    }
    rail.onkeydown = event => {
      if (event.target !== rail || ui.pending) return
      if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') { event.preventDefault(); move(event.key === 'ArrowRight' ? step() : -step()) }
      else if (event.key === 'Home' || event.key === 'End') { event.preventDefault(); rail.scrollLeft = event.key === 'Home' ? 0 : rail.scrollWidth }
    }
    controls.append(previous, next); heading.append(label, controls); section.append(heading, rail); rails.push({ node: rail, key, update }); parent.append(section)
    return rail
  }
  function rememberScroll() {
    if (!scrollRestored) return
    if (overview.hidden) { ui.listingTop = page.scrollTop; return }
    ui.scrollTop = page.scrollTop
    if (discovery.hidden) return
    ui.rails ||= {}
    for (const rail of rails) ui.rails[rail.key] = rail.node.scrollLeft
  }
  function restoreScroll() {
    page.scrollTop = (overview.hidden ? ui.listingTop : ui.scrollTop) || 0
    if (!overview.hidden && !discovery.hidden) {
      for (const rail of rails) { rail.node.scrollLeft = ui.rails?.[rail.key] || 0; rail.update() }
    }
    scrollRestored = true
  }
  function changeInstallation(app: Listing, add: boolean, key: string) {
    if (ui.pending) return
    rememberScroll()
    if (ui.filter && ui.filter !== 'all') {
      ui.retainedApps ||= []
      if (!ui.retainedApps.includes(app)) ui.retainedApps.push(app)
    }
    host.install(app, add, key)
  }
  function primaryAction(app: Listing, key: string, context = '') {
    const action = button('', 'lp-store-get')
    action.dataset.storeFocus = key
    action.onclick = () => {
      if (!installed.has(app)) changeInstallation(app, true, key)
      else { rememberScroll(); host.open(app) }
    }
    return { action, update() {
      const has = installed.has(app), verb = has ? 'Open' : 'Get'
      action.disabled = Boolean(ui.pending)
      action.toggleAttribute('data-saving', Boolean(ui.pending && ui.focusApp === app))
      action.dataset.get = String(!has)
      if (action.textContent !== verb) action.textContent = verb
      action.setAttribute('aria-label', `${verb} ${labels.get(app)}${context ? ` from ${context}` : ''}`)
    } }
  }
  function removeAction(app: Listing, key: string, full = false) {
    const remove = button(full ? 'Remove app' : 'Remove', 'lp-store-remove')
    remove.setAttribute('aria-label', `Remove ${labels.get(app)} from this phone`)
    remove.onclick = () => changeInstallation(app, false, key)
    return remove
  }
  function infoButton(app: Listing, key: string, context = '') {
    const info = button('', 'lp-store-info'), copy = el('span', 'lp-store-copy')
    info.dataset.storeFocus = key
    info.setAttribute('aria-label', `View ${labels.get(app)}${context ? ` from ${context}` : ''}`)
    copy.append(el('strong', '', labels.get(app)), el('small', '', POCKET_APP_DESCRIPTIONS[app][0]))
    info.append(appIcon(app), copy)
    info.onclick = () => showListing(app, key)
    return info
  }
  const controls: Array<() => void> = []
  function row(app: Listing, group = 'app', context = '') {
    const card = el('article', context ? 'lp-store-feature-caption' : 'lp-store-app')
    const key = `${group}:${app}`, info = infoButton(app, `view:${key}`, context)
    const actions = el('div', 'lp-store-actions'), primary = primaryAction(app, key, context)
    actions.append(primary.action)
    const remove = !context && !POCKET_SYSTEM_APPS.includes(app) ? removeAction(app, key) : null
    if (remove) actions.append(remove)
    controls.push(() => {
      info.disabled = Boolean(ui.pending)
      primary.update()
      if (remove) { remove.disabled = Boolean(ui.pending) || !installed.has(app); remove.hidden = !installed.has(app) }
      if (!context) card.dataset.highlighted = String(ui.focusApp === app)
    })
    card.append(info, actions)
    return card
  }
  const spotlight = collection('Spotlight', 'spotlight', discovery)
  for (const [app, title] of [['camera', 'Stories, in focus.'], ['weather', 'A world with weather.'], ['trackers', 'Every little change.']] as const) {
    const card = el('article', 'lp-store-feature'), art = storeBanner(app), cover = button('', 'lp-store-cover')
    art.dataset.bannerApp = app
    cover.dataset.storeFocus = `cover:${app}`
    cover.setAttribute('aria-label', `${title} View ${labels.get(app)}`)
    cover.onclick = () => showListing(app, `cover:${app}`)
    controls.push(() => { cover.disabled = Boolean(ui.pending) })
    cover.append(art, el('span', 'lp-store-feature-headline', title))
    card.append(cover, row(app, 'spotlight', 'Spotlight')); spotlight.append(card)
  }
  const list = el('div', 'lp-store-list'), empty = el('p', 'lp-store-empty', 'No matching apps.')
  const catalogHeading = el('h2', 'lp-store-catalog-title'), count = el('span', 'lp-store-count')
  const title = el('div', 'lp-store-section-heading'); title.append(catalogHeading, count)
  const featured: Listing[] = ['maps', 'stickers', 'bank', 'birthdays', 'dating', 'messages', 'notes', 'trackers']
  const entries = [...featured, ...catalog.map(meta => meta.app).filter(app => !featured.includes(app))].map(app => {
    const card = row(app); list.append(card)
    return { card, app, text: [labels.get(app), ...POCKET_APP_DESCRIPTIONS[app], category(app)].join(' ').toLowerCase() }
  })
  // Keep the two secondary collections after the catalog, in normal keyboard order.
  const more = el('div', 'lp-store-more'), social = el('section', 'lp-store-soon')
  social.setAttribute('aria-label', 'Socials for your pocket')
  social.append(storeBanner('social'), el('h2', '', 'Socials are here.'), el('p', '', 'Your cast, your communities, and people you haven’t met yet.'))
  for (const app of ['twitter', 'discord', 'instagram', 'tumblr'] as const) social.append(row(app, 'socials', 'Socials'))
  more.append(social)
  const everyday = collection('Everyday favorites', 'everyday', more)
  for (const app of ['messages', 'notes', 'gallery'] as const) {
    const tile = row(app, 'everyday', 'Everyday favorites'); tile.classList.add('lp-store-tile'); everyday.append(tile)
  }
  more.append(el('p', 'lp-store-note', 'Made for your pocket.'))
  overview.append(title, list, empty, more, el('p', 'lp-store-note', 'Removing an app hides it from this phone. Your saved data and layout stay safe.'))
  const filterButtons: Array<[string, HTMLButtonElement]> = []
  function applyFilter() {
    const term = ui.query?.trim().toLowerCase() || '', filter = ui.filter || 'all'
    let matches = 0
    for (const entry of entries) {
      const included = filter === 'all' || ui.retainedApps?.includes(entry.app) || installed.has(entry.app) === (filter === 'installed')
      entry.card.hidden = !included || !entry.text.includes(term)
      if (!entry.card.hidden) matches++
    }
    for (const [value, control] of filterButtons) {
      control.setAttribute('aria-pressed', String(value === filter)); control.disabled = Boolean(ui.pending)
    }
    empty.hidden = matches > 0
    discovery.hidden = more.hidden = Boolean(term || filter !== 'all')
    catalogHeading.textContent = term ? 'Search results' : filter === 'installed' ? 'On your phone' : filter === 'available' ? 'Available apps' : 'Pocket apps'
    count.textContent = discovery.hidden ? `${matches} result${matches === 1 ? '' : 's'}` : ''
  }
  function resetResults() {
    rememberScroll()
    ui.retainedApps = []; ui.scrollTop = 0
    applyFilter(); restoreScroll()
    status.textContent = count.textContent || 'All apps'
  }
  for (const [value, name] of [['all', 'All apps'], ['installed', 'On your phone'], ['available', 'Available']] as const) {
    const filter = button(name, 'lp-store-filter'); filter.dataset.storeFocus = `filter:${value}`
    filter.onclick = () => { ui.filter = value; resetResults() }
    filters.append(filter); filterButtons.push([value, filter])
  }
  search.oninput = () => { ui.query = search.value; resetResults() }
  search.onkeydown = event => { if (event.key === 'Escape' && search.value) event.stopPropagation() }

  function buildDetail(app: Listing) {
    const name = labels.get(app)!, [tagline, description] = POCKET_APP_DESCRIPTIONS[app]
    const hero = el('header', 'lp-store-hero'), copy = el('div'), key = `detail:${app}`, primary = primaryAction(app, key)
    copy.append(el('h2', '', name), el('small', '', tagline), primary.action)
    hero.append(appIcon(app), copy)
    const system = POCKET_SYSTEM_APPS.includes(app), meta = el('div', 'lp-store-meta')
    function fact(label: string, value = '') {
      const field = el('span', '', label), text = el('b', '', value)
      field.append(text); meta.append(field); return text
    }
    fact('Category', category(app)); fact('Access', system ? 'Built-in' : 'Free')
    const device = fact('Device'), note = el('small'), remove = system ? null : removeAction(app, key, true)
    if (system) note.textContent = 'This essential Pocket app stays on your phone.'
    else {
      const available = el('span', '', 'Get adds this app to this phone only.')
      const onPhone = el('span', '', 'Removing this app keeps its data and Home position.')
      note.className = 'lp-store-access'; note.append(available, onPhone)
    }
    const banner = app === 'trackers' ? app : category(app) === 'Social' ? 'social' : app === 'maps' || app === 'weather' ? 'weather' : 'camera'
    detail.replaceChildren(hero, meta, storeBanner(banner), el('h3', '', `About ${name}`), el('p', '', description), note)
    if (remove) detail.append(remove)
    return () => {
      const has = installed.has(app)
      primary.update()
      device.textContent = has ? 'Installed' : 'Available'
      note.dataset.installed = String(has)
      if (remove) { remove.style.visibility = has ? '' : 'hidden'; remove.disabled = Boolean(ui.pending) || !has }
    }
  }
  let updateDetail: (() => void) | undefined
  let displayedListing: Listing | undefined
  function setScreen() {
    displayedListing = ui.listing
    overview.hidden = searchLabel.hidden = Boolean(ui.listing)
    detail.hidden = !ui.listing
    page.dataset.storeScreen = ui.listing ? 'detail' : 'catalog'
    backButton.hidden = !ui.listing && !host.back
    backButton.setAttribute('aria-label', ui.listing ? 'Back to App Store' : '‹ Back')
    if (ui.listing) updateDetail = buildDetail(ui.listing)
    else { updateDetail = undefined; detail.replaceChildren() }
  }
  function showListing(app: Listing, key: string) {
    rememberScroll()
    ui.listing = app; ui.listingTop = 0; ui.returnFocus = key
    setScreen(); updateDetail?.(); restoreScroll(); backButton.focus({ preventScroll: true })
  }

  // Keep the sheet within the active handset rather than blocking the surrounding host.
  const sheet = el('div', 'lp-store-overlay'), panel = el('section', 'lp-store-library lp-store')
  const close = button('', 'lp-store-close'), sheetHeader = el('header'), library = el('div')
  close.innerHTML = glyph('close'); close.setAttribute('aria-label', 'Close installed apps')
  sheetHeader.append(el('h2', '', 'Installed apps'), close)
  panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'true'); panel.setAttribute('aria-label', 'Installed apps')
  panel.append(sheetHeader, el('p', '', 'Select an app to view details and manage it.'), library); sheet.append(panel)
  function dismiss() {
    sheet.remove(); nav.inert = content.inert = false
    manage.focus({ preventScroll: true })
  }
  let lastInstalled = close
  const installedRows = new Map<Listing, HTMLButtonElement>()
  for (const { app, label } of catalog) {
    const item = button('', 'lp-store-library-item'), arrow = el('span')
    arrow.innerHTML = glyph('next'); item.append(appIcon(app), el('span', '', label), arrow)
    item.onclick = () => { dismiss(); showListing(app, 'library') }
    library.append(item); installedRows.set(app, item)
  }
  manage.onclick = () => {
    nav.inert = content.inert = true
    page.prepend(sheet)
    panel.scrollTop = 0
    const selected = ui.listing && installedRows.get(ui.listing)
    if (selected && !selected.hidden) {
      selected.focus({ preventScroll: true })
      panel.scrollTop = selected.offsetTop - panel.offsetTop - sheetHeader.offsetHeight
    } else close.focus({ preventScroll: true })
  }
  close.onclick = dismiss
  sheet.onclick = event => { if (event.target === sheet) dismiss() }
  sheet.onkeydown = event => {
    if (event.key !== 'Tab') return
    event.stopPropagation()
    if (event.shiftKey && event.target === close) { event.preventDefault(); lastInstalled.focus() }
    else if (!event.shiftKey && event.target === lastInstalled) { event.preventDefault(); close.focus() }
  }
  function back() {
    if (sheet.parentElement) { dismiss(); return true }
    if (!ui.listing) return false
    if (ui.pending) return true
    ui.listing = undefined
    setScreen(); restoreScroll()
    const target = [...overview.querySelectorAll<HTMLElement>('[data-store-focus]')].find(node => node.dataset.storeFocus === ui.returnFocus && !node.closest('[hidden]'))
    ;(target || manage).focus({ preventScroll: true })
    return true
  }
  backButton.onclick = () => { if (!back()) host.back?.() }
  page.addEventListener('keydown', event => {
    if (event.key === 'Escape' && back()) { event.preventDefault(); event.stopPropagation() }
  })
  function update(next: LauncherLayout) {
    const top = page.scrollTop, busy = Boolean(ui.pending)
    const activeItem = page.ownerDocument.activeElement
    const screenChanged = displayedListing !== ui.listing
    installed = new Set(pocketInstalledApps(next))
    if (screenChanged) {
      if (sheet.parentElement) dismiss()
      if (!displayedListing) rememberScroll()
      setScreen()
    }
    if (error.textContent !== (ui.error || '')) error.textContent = ui.error || ''
    notice.hidden = !ui.error; dismissError.disabled = busy
    search.disabled = manage.disabled = backButton.disabled = close.disabled = busy
    if (search.value !== (ui.query || '')) search.value = ui.query || ''
    for (const [app, item] of installedRows) {
      item.hidden = !installed.has(app); item.disabled = busy
      if (!item.hidden) lastInstalled = item
      if (item.hidden && item === activeItem) close.focus({ preventScroll: true })
    }
    for (const updateControl of controls) updateControl()
    applyFilter(); updateDetail?.()
    for (const rail of rails) { rail.node.tabIndex = busy ? -1 : 0; rail.update() }
    content.setAttribute('aria-busy', String(busy))
    if (busy || status.hasAttribute('data-pending')) {
      status.textContent = busy ? 'Updating apps…' : ui.error ? '' : 'Apps updated.'
      status.toggleAttribute('data-pending', busy)
    }
    if (screenChanged) {
      restoreScroll()
      if (ui.listing) backButton.focus({ preventScroll: true })
    } else page.scrollTop = top
  }
  setScreen(); update(host.layout); storeViews.set(page, { update, back })
  page.onscroll = () => {
    if (!content.isConnected || !scrollRestored) return
    if (overview.hidden) ui.listingTop = page.scrollTop
    else ui.scrollTop = page.scrollTop
  }
  const win = content.ownerDocument.defaultView
  const frame = win?.requestAnimationFrame?.(() => { if (page.isConnected && !scrollRestored) restoreScroll() })
  if (frame === undefined) restoreScroll()
  const resize = win?.ResizeObserver && new win.ResizeObserver(() => { for (const rail of rails) rail.update() })
  for (const rail of rails) resize?.observe(rail.node)
  host.onCleanup?.(() => {
    if (content.isConnected) rememberScroll()
    if (frame !== undefined) win?.cancelAnimationFrame?.(frame)
    resize?.disconnect(); storeViews.delete(page)
  })
  return page
}
