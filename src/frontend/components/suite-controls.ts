import { el } from '../shared.js'
import { pocketIcon, type PocketIconName } from './pocket-icons.js'

/** Retain the text name when presenting a handset action as an icon. */
export function iconControl(control: HTMLButtonElement, name: PocketIconName): void {
  control.title = control.getAttribute('aria-label') || control.textContent || ''
  control.classList.add('lp-suite-icon')
  control.replaceChildren(pocketIcon(name), el('span', 'lp-visually-hidden', control.textContent || control.title))
}

export function styleSuiteAction(control: HTMLButtonElement): void {
  switch (control.textContent) {
    case 'New': case 'Add': iconControl(control, 'plus'); break
    case 'Edit': iconControl(control, 'pencil'); break
    case 'Refresh': iconControl(control, 'replay'); break
    case '⋯': iconControl(control, 'more'); break
    case 'Save': control.classList.add('lp-suite-done'); break
  }
}
