import type { GalleryResult } from '../../types.js'
import { GALLERY_PAGE_SIZE } from '../../domain/gallery-page.js'
import { button, el } from '../shared.js'
import { pocketIcon } from '../components/pocket-icons.js'
import { iconControl } from '../components/suite-controls.js'

type Photo = GalleryResult['data'][number]
interface GalleryHost {
  gallery: GalleryResult
  scope: string
  loading: boolean
  error: string
  selected: string
  request(scope: string, offset?: number): void
  open(item: Photo): void
  empty(): HTMLElement
}

function photoDate(item: Photo): string {
  if (!item.createdAt) return ''
  return new Date(item.createdAt * 1000).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
}

export function galleryPhotoInfo(item: Photo): string {
  return [photoDate(item), item.width && item.height ? `${item.width} × ${item.height}` : '', item.mimeType?.split('/')[1]?.toUpperCase()].filter(Boolean).join(' · ')
}

function thumbnail(item: Photo, host: GalleryHost): HTMLButtonElement {
  const tile = button('', 'lp-gallery-item')
  tile.title = item.filename || 'Gallery image'
  tile.setAttribute('aria-label', `Open photo: ${tile.title}`)
  tile.dataset.selected = String(item.id === host.selected)
  if (item.id === host.selected) tile.setAttribute('aria-current', 'true')
  const image = el('img')
  image.loading = 'lazy'
  image.alt = ''
  image.addEventListener('error', () => {
    tile.dataset.missing = 'true'
    const missing = el('span', 'lp-gallery-missing')
    missing.append(pocketIcon('photo'), 'Image unavailable')
    image.replaceWith(missing)
  }, { once: true })
  image.src = item.thumbnailUrl || item.url
  tile.append(image)
  if (item.filename) tile.append(el('span', 'lp-gallery-meta', item.filename))
  tile.addEventListener('click', () => host.open(item))
  return tile
}

/** Use only this page of the host library; filtering and pagination stay server-side. */
export function galleryLibrary(page: HTMLElement, content: HTMLElement, host: GalleryHost): void {
  const { gallery, loading, scope } = host
  page.classList.add('lp-gallery')
  const filters = el('div', 'lp-gallery-filters')
  filters.setAttribute('role', 'group')
  filters.setAttribute('aria-label', 'Photo source')
  for (const [key, label] of [['chat', 'This chat'], ['character', 'Character'], ['phone', 'Pocket'], ['all', 'All']]) {
    const chip = button(label, 'lp-chip')
    chip.setAttribute('aria-pressed', String(key === scope))
    chip.onclick = () => host.request(key)
    filters.append(chip)
  }
  content.before(filters)
  content.setAttribute('aria-busy', String(loading))
  if (host.error) content.append(el('p', 'lp-gallery-error', host.error))
  // A date can span two pages. Preserve the host order and start a fresh section here.
  let group: HTMLElement | undefined, lastDate = ''
  for (const item of gallery.data) {
    const date = photoDate(item)
    if (!group || date !== lastDate) {
      group = el('div', 'lp-gallery-grid')
      if (date) content.append(el('h2', 'lp-gallery-date', date))
      content.append(group)
      lastDate = date
    }
    group.append(thumbnail(item, host))
  }
  if (gallery.data.length === 1) content.classList.add('lp-gallery-single')
  if (!gallery.data.length && !loading && !host.error) content.append(host.empty())
  const offset = gallery.offset || 0, limit = gallery.limit || GALLERY_PAGE_SIZE
  if (!offset && gallery.total <= limit && !loading) return
  const pager = el('nav', 'lp-gallery-pagination')
  pager.setAttribute('aria-label', 'Gallery pages')
  const previous = button('Previous', 'lp-gallery-page'), next = button('Next', 'lp-gallery-page')
  iconControl(previous, 'back'); iconControl(next, 'back')
  previous.disabled = loading || offset === 0
  next.disabled = loading || offset + limit >= gallery.total
  previous.onclick = () => host.request(scope, Math.max(0, offset - limit))
  next.onclick = () => host.request(scope, offset + limit)
  const range = el('span', '', loading ? 'Loading images…' : `${offset + 1}–${offset + gallery.data.length} of ${gallery.total}`)
  range.setAttribute('role', 'status')
  pager.append(previous, range, next)
  content.after(pager)
}
