import {test,expect} from 'bun:test'
import {defaultPreferences,normalizePreferences} from '../src/domain/preferences.js'
import {normalizeChatAppearance} from '../src/domain/chat-appearance.js'
import {handsetAppearance} from '../src/frontend/components/handset-appearance.js'
import type { PocketConversation, PocketResolvedImage } from '../src/types.js'

test('custom Persona hardware and chat layers resolve independently for the handset and inline cutaway', () => {
  const source = {kind:'asset', assetId:'fixture'}
  const prefs = normalizePreferences({ ...defaultPreferences(), independentUiScale:true, mobileUiScale:.8, desktopUiScale:1.2,
    chatWallpaper:{source}, iconPack:'paper', personaAppearance:{fern:{enabled:true, colors:{bezel:'#967abb'},
      iconPack:'custom',iconBackground:'#323233',iconForeground:'#fffffe', chatWallpaperEnabled:true,
      chatWallpaper:{source,fit:'stretch',focalX:.1,focalY:.2}}} })
  const image = (url:string):PocketResolvedImage => ({url, status:'ready',sourceKind:'asset',sourceLabel:'Photo'})
  const images={deviceHome:image('home'),deviceChat:image('device'),personaHome:image('other'),personaChat:image('fern')}
  const thread={id:'a', appearance:normalizeChatAppearance({radius:0,padding:20,wallpaper:{source,fit:'contain',focalX:.25,focalY:.75}})} as PocketConversation
  const personal=handsetAppearance(prefs,'fern',images,thread,{a:'thread'},true)
  expect(personal.colors.bezel).toBe('#967abb');expect(personal.iconForeground).toBe('#fffffe')
  expect(personal.scale).toBe(.8);expect(personal.radius).toBe(0);expect(personal.padding).toBe(20)
  expect(personal.chat.image).toContain('url("thread")');expect(personal.chat.size).toContain('contain');expect(personal.chat.position).toContain('25% 75%')
  const inherited=handsetAppearance(prefs,'fern',images,undefined,{},false)
  expect(inherited.chat.size).toContain('100% 100%');expect(inherited.chat.image).toContain('url("fern")')
  const inspected=handsetAppearance(prefs,undefined,images,undefined,{},false)
  expect(inspected.colors.bezel).toBe(prefs.colors.bezel);expect(inspected.scale).toBe(1.2);expect(inspected.iconPack).toBe('paper')
  expect(inspected.chat.image).toContain('url("device")')
})

test('appearance defaults migrate safely and separate platform scales remain bounded',()=>{
  const old=normalizePreferences({uiScale:1.2})
  expect(old.independentUiScale).toBe(false);expect(old.mobileUiScale).toBe(1.2);expect(old.desktopUiScale).toBe(1.2)
  const malformed=normalizePreferences({...defaultPreferences(),mobileUiScale:99,desktopUiScale:-2,iconPack:'unknown',iconBackground:'url(evil)',bubblePadding:0})
  expect(malformed.mobileUiScale).toBe(1.3);expect(malformed.desktopUiScale).toBe(.7)
  expect(malformed.iconPack).toBe('classic');expect(malformed.iconBackground).toBe('#524478');expect(malformed.bubblePadding).toBe(4)
  expect(normalizeChatAppearance({radius:99,padding:Infinity})).toEqual({radius:32})
})


test('Persona icon packs are optional, validated, and preserve device defaults',()=>{
  const preferences=normalizePreferences({...defaultPreferences(),iconPack:'paper',personaAppearance:{fern:{enabled:true,iconPack:'midnight',iconBackground:'bad',iconForeground:'#abcdef'},legacy:{enabled:true},unknown:{enabled:true,iconPack:'invalid'}}})
  expect(preferences.iconPack).toBe('paper')
  expect(preferences.personaAppearance.fern.iconPack).toBe('midnight')
  expect(preferences.personaAppearance.fern.iconBackground).toBe('#524478')
  expect(preferences.personaAppearance.fern.iconForeground).toBe('#abcdef')
  expect(preferences.personaAppearance.legacy.iconPack).toBeUndefined()
  expect(preferences.personaAppearance.unknown.iconPack).toBeUndefined()
})
