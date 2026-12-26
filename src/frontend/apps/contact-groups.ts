import type { ContactsViewHost } from './contacts.js'
import { contactFace, face, renderNpcBank, searchBox } from './contacts-browser.js'
import { applyRankedSearch } from '../components/ranked-search.js'
import { button, el } from '../shared.js'
import { actionGroup, fieldBlock, identityBlock, sectionBlock } from '../components/ui.js'

function members(host: ContactsViewHost, bank: boolean) {
  return bank ? host.npcBank : host.state.contacts
}

function groupEditor(host: ContactsViewHost, bank: boolean, importing = false) {
  const group = (bank ? host.bankGroups : host.state.contactGroups || []).find(group => group.id === host.selectedGroupId)
  if (host.selectedGroupId && !group) return host.empty('Group unavailable', 'This group has been removed.')
  const { page, content } = host.page(importing ? 'Import Cast' : group ? `Edit ${group.name}` : bank ? 'New Portable Cast' : 'New Contact Group', bank ? 'Saved NPC identities across chats' : 'Contacts in this roleplay')
  page.classList.add('lp-contacts', 'lp-contact-members')
  const name = el('input', 'lp-input'); name.value = host.collectionDraft?.name as string ?? group?.name ?? ''; name.placeholder = 'Group name'
  const selected = new Set(host.collectionDraft?.memberIds as string[] ?? group?.memberIds ?? [])
  const choices = el('div', 'lp-contact-members-list')
  const available = members(host, bank).filter(entry => !importing || group?.memberIds.includes(entry.id))
  const count = el('p', 'lp-copy')
  count.setAttribute('role', 'status')
  const actions = actionGroup()
  const save = button(host.collectionSaving ? 'Saving…' : importing ? 'Import selected' : 'Save group', 'lp-button lp-button-primary')
  const remember = () => {
    const memberIds = [...choices.querySelectorAll<HTMLInputElement>('input:checked')].map(input => input.value)
    host.updateCollectionDraft({ name: name.value, memberIds })
    count.textContent = `${memberIds.length} selected${importing ? ' · linked members will be reused' : ''}`
    save.disabled = host.collectionSaving || !memberIds.length || (!importing && !name.value.trim())
  }
  for (const entry of available) {
    const row = el('label', 'lp-directory-row')
    const check = el('input'); check.type = 'checkbox'; check.value = entry.id; check.checked = selected.has(entry.id)
    const linked = bank && host.state.contacts.some(contact => contact.source.kind === 'npc' && contact.source.bankId === entry.id)
    const avatar = 'source' in entry ? contactFace(entry) : face(entry.name, entry.avatarUrl, entry.accent, entry.avatarFocus)
    row.append(avatar, identityBlock({ name: entry.name, meta: [entry.role, linked && 'Already in this chat'].filter(Boolean).join(' · ') }), check)
    check.addEventListener('change', remember); choices.append(row)
  }
  const all = button('Select all', 'lp-button lp-button-quiet')
  all.addEventListener('click', () => { for (const input of choices.querySelectorAll<HTMLInputElement>('input')) input.checked = true; remember() })
  const none = button('Clear', 'lp-button lp-button-quiet')
  none.addEventListener('click', () => { for (const input of choices.querySelectorAll<HTMLInputElement>('input')) input.checked = false; remember() })
  actions.append(all, none)
  name.addEventListener('input', remember)
  save.addEventListener('click', () => {
    const memberIds = [...choices.querySelectorAll<HTMLInputElement>('input:checked')].map(input => input.value)
    host.saveCollection(importing ? 'lumiphone:npc_cast_import' : bank ? 'lumiphone:npc_cast_save' : 'lumiphone:contact_group_save', { groupId: group?.id, name: name.value.trim(), memberIds })
  })
  if (!importing) content.append(fieldBlock('Name', name))
  else content.append(el('p', 'lp-copy', 'Import stable profiles and photos. Presence, relationships, messages, and tracker values stay in their original chats.'))
  actions.prepend(count)
  content.append(actions, choices, save)
  if (!available.length) content.append(el('p', 'lp-copy', bank ? 'Save some NPC profiles to the Bank first.' : 'Add contacts first.'))
  remember()
  return page
}

function bankEditor(host: ContactsViewHost) {
  const entry = host.npcBank.find(entry => entry.id === host.selectedContactId)
  if (!entry) return host.empty('Profile unavailable', 'This NPC Bank profile has been removed.')
  const { page, content } = host.page('Edit Bank Profile', 'Changes affect future imports')
  page.classList.add('lp-contacts', 'lp-bank-editor')
  const form = el('div', 'lp-contact-fields')
  content.append(face(entry.name, entry.avatarUrl, entry.accent, entry.avatarFocus), form)
  const source = { ...entry, ...host.collectionDraft }
  const fields: Record<string, HTMLInputElement | HTMLTextAreaElement> = {}
  for (const [key, label, multiline, value] of [
    ['name', 'Name', false, source.name], ['role', 'Role', false, source.role], ['identityBrief', 'Compact profile', true, source.identityBrief],
    ['personality', 'Personality', true, source.phoneProfile?.personality], ['appearance', 'Appearance', true, source.phoneProfile?.appearance], ['textingStyle', 'Texting style', true, source.phoneProfile?.textingStyle],
    ['aliases', 'Aliases · one per line', true, (source.aliases as string[]).join('\n')], ['tags', 'Tags · one per line', true, (source.tags as string[]).join('\n')],
  ] as const) {
    const input = multiline ? el('textarea', 'lp-textarea') : el('input', 'lp-input'); input.value = String(value || ''); fields[key] = input; form.append(fieldBlock(label, input))
  }
  const collect = () => ({ name: fields.name.value, role: fields.role.value, identityBrief: fields.identityBrief.value, phoneProfile: { personality: fields.personality.value, appearance: fields.appearance.value, textingStyle: fields.textingStyle.value }, aliases: fields.aliases.value.split('\n').filter(Boolean), tags: fields.tags.value.split('\n').filter(Boolean) })
  content.addEventListener('input', () => host.updateCollectionDraft(collect()))
  const save = button(host.collectionSaving ? 'Saving…' : 'Save Bank profile', 'lp-button lp-button-primary'); save.disabled = host.collectionSaving
  save.addEventListener('click', () => host.saveCollection('lumiphone:npc_bank_edit', { bankId: entry.id, entry: collect() }))
  content.append(save)
  return page
}

export function renderContactGroups(host: ContactsViewHost) {
  if (host.selectedView === 'group-config') return groupEditor(host, false)
  if (host.selectedView === 'cast-config') return groupEditor(host, true)
  if (host.selectedView === 'cast-import') return groupEditor(host, true, true)
  if (host.selectedView === 'bank-entry') return bankEditor(host)
  if (host.selectedView === 'bank') return renderNpcBank(host)
  const {page,content}=host.page('Contact Groups','Collections for this roleplay',{label:'New',callback:()=>host.selectGroup('','group-config')})
  page.classList.add('lp-contacts', 'lp-bank-organized')
  const groups=host.state.contactGroups||[],search=searchBox('Search contact groups','')
  const cards:Array<{node:HTMLElement;name:string;terms:string}>=[]
  const bank=button('NPC Bank & portable casts','lp-button lp-button-quiet');bank.onclick=()=>host.selectGroup('','bank');content.append(search,bank)
  for(const group of groups){
    const people=group.memberIds.map(id=>host.state.contacts.find(entry=>entry.id===id)).filter(entry=>Boolean(entry))
    const {section,body}=sectionBlock(group.name,`${people.length} members`,'lp-card lp-contact-group')
    const roster = el('div', 'lp-contact-roster')
    const stack = el('span', 'lp-directory-stack')
    for (const person of people.slice(0,3)) stack.append(contactFace(person!))
    if (people.length) roster.append(stack)
    roster.append(el('p','lp-copy',people.map(entry=>entry!.name).join(' · ')||'No members left. Edit this group to add people.'))
    body.append(roster)
    const actions=actionGroup(),edit=button('Edit','lp-button lp-button-quiet'),chat=button('Start group chat'),save=button(group.bankGroupId?'Update saved cast':'Save as portable cast','lp-button lp-button-quiet'),remove=button('Remove group','lp-button lp-button-danger')
    edit.onclick=()=>host.selectGroup(group.id,'group-config');chat.disabled=group.memberIds.length<2;chat.onclick=()=>host.startGroup(group.name,group.memberIds)
    save.disabled=!people.length||people.some(entry=>entry!.source.kind!=='npc')||host.collectionSaving;save.onclick=()=>host.saveCollection('lumiphone:contact_group_bank',{groupId:group.id})
    if(save.disabled&&people.length)body.append(el('p','lp-copy','Portable casts contain Pocket NPCs. Linked Characters stay local.'))
    remove.disabled=host.collectionSaving;remove.onclick=()=>host.saveCollection('lumiphone:contact_group_delete',{groupId:group.id})
    chat.classList.add('lp-button-primary')
    actions.append(chat,edit,save,remove);body.append(actions);content.append(section);cards.push({node:section,name:group.name,terms:group.name+' '+people.map(entry=>entry!.name).join(' ')})
  }
  if(!groups.length)content.append(el('p','lp-copy','Organize a cast, family, team, or faction here.'))
  const empty=el('p','lp-copy','No matching groups.');empty.hidden=true;content.append(empty)
  search.oninput=()=>{empty.hidden=applyRankedSearch(cards,search.value)>0||!search.value.trim()}
  return page
}
