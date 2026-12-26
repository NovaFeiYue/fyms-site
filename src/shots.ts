import type { ImageMetadata } from 'astro'
import type { Locale } from './i18n'

// 截图按「名字-深浅-设备」命名，繁中和英文在最后加语言。有的页面一直是深色，没有浅色那张。
const files = import.meta.glob<{ default: ImageMetadata }>('./assets/shots/*.webp', { eager: true })
const SUFFIX: Record<Locale, string> = { 'zh-CN': '', 'zh-TW': '-zh-hant', en: '-en' }

/** 这种语言还没有拍的，整处先用简中的，不会一张英文一张中文 */
export function pair(name: string, device: 'desk' | 'phone', locale: Locale) {
  const shot = (tone: string, suffix: string) => files[`./assets/shots/${name}-${tone}-${device}${suffix}.webp`]?.default
  const suffix = shot('dark', SUFFIX[locale]) ? SUFFIX[locale] : ''
  const dark = shot('dark', suffix), light = shot('light', suffix)
  if (!dark) throw Error(`没有截图 ${name}-dark-${device}`)
  return light ? [{ image: dark, only: 'd' }, { image: light, only: 'l' }] : [{ image: dark, only: '' }]
}

// 实测这类界面截图用 AVIF 只小一点点，编码却慢几十倍，所以只出 WebP。
export const look = {
  desk: { widths: [640, 960, 1280, 1760, 2360], quality: 74 },
  phone: { widths: [320, 480, 640, 780], quality: 72 },
}
