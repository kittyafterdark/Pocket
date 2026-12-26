import type { DevicePreferences, PocketConversation, PocketResolvedWallpapers, PocketWallpaper } from '../../types.js'
import { wallpaperCss } from '../../domain/preferences.js'
import { personaWallpaperActive } from '../../domain/wallpaper-scope.js'
import { ICON_PACKS } from './appearance-controls.js'

function wallpaper(setting: PocketWallpaper, url: string, top: string, bottom: string) {
  const gradient = wallpaperCss(top, bottom)
  if (!url || !setting.source) return { hasImage:false, image: gradient, size: 'cover', position: 'center' }
  const scrim = `rgba(7,6,11,${setting.scrim})`
  const fit = setting.fit === 'stretch' ? '100% 100%' : setting.fit
  return {
    hasImage:true, image: `linear-gradient(${scrim},${scrim}),url(${JSON.stringify(url)}),${gradient}`,
    size: `cover,${fit},cover`, position: `center,${setting.focalX * 100}% ${setting.focalY * 100}%,center`,
  }
}

/** Use the rendered device's identity, never the last conversation opened on a different phone. */
export function handsetAppearance(
  settings: DevicePreferences, personaId: string | undefined, images: PocketResolvedWallpapers,
  conversation: PocketConversation | undefined, conversationImages: Record<string, string>, mobile: boolean,
) {
  const persona = personaId ? settings.personaAppearance[personaId] : undefined
  const profile = persona?.enabled ? persona : undefined
  const { colors, theme } = profile || settings
  const ownHome = persona && personaWallpaperActive(persona, 'home')
  const ownChat = persona && personaWallpaperActive(persona, 'chat')
  const chat = conversation?.appearance
  const override = conversation && chat?.wallpaper?.source && conversationImages[conversation.id]
    ? { setting: chat.wallpaper, url: conversationImages[conversation.id] } : undefined
  const customPack = profile?.iconPack ? profile : settings
  const iconPack = customPack.iconPack ?? settings.iconPack
  const pack = ICON_PACKS[iconPack]
  return {
    colors, theme, iconPack,
    iconBackground: iconPack === 'custom' ? customPack.iconBackground ?? settings.iconBackground : pack.background,
    iconForeground: iconPack === 'custom' ? customPack.iconForeground ?? settings.iconForeground : pack.glyph,
    home: wallpaper(ownHome ? persona.homeWallpaper : settings.homeWallpaper,
      ownHome ? images.personaHome.url : images.deviceHome.url, colors.wallpaperPrimary, colors.wallpaperSecondary),
    chat: wallpaper(override?.setting ?? (ownChat ? persona.chatWallpaper : settings.chatWallpaper),
      override?.url ?? (ownChat ? images.personaChat.url : images.deviceChat.url), colors.chatPrimary, colors.chatSecondary),
    radius: chat?.radius ?? settings.bubbleRadius, padding: chat?.padding ?? settings.bubblePadding,
    scale: settings.independentUiScale ? mobile ? settings.mobileUiScale : settings.desktopUiScale : settings.uiScale,
    personaCss: profile?.customCss,
  }
}
