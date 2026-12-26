import type { ImageMetadata } from 'astro'
import { join } from 'node:path'
import sharp from 'sharp'

// 截图按「名字-深浅-设备」命名。有的页面一直是深色，没有浅色那张。
const files = import.meta.glob<{ default: ImageMetadata }>('./assets/shots/*.webp', { eager: true })
// DRAFT=1 时缺的截图用首页那张顶着，只用来看排版
const draft = process.env.DRAFT === '1'
const exact = (name: string) => files[`./assets/shots/${name}.webp`]?.default
export const shot = (name: string) => exact(name) ?? (draft ? exact(name.replace(/^[a-z]+/, 'home')) : undefined)
export const hasPhone = (name: string) => Boolean(exact(`${name}-dark-phone`))

export function pair(name: string, device: 'desk' | 'phone') {
  const dark = shot(`${name}-dark-${device}`), light = shot(`${name}-light-${device}`)
  if (!dark) throw Error(`没有截图 ${name}-dark-${device}`)
  return light ? [{ image: dark, only: 'd' }, { image: light, only: 'l' }] : [{ image: dark, only: '' }]
}

// 实测这类界面截图用 AVIF 只小一点点，编码却慢几十倍，所以只出 WebP。
// 质量从 68/66 微调到 74/72，让界面内的小号中文字更清晰，同时体积保持轻量。
export const look = {
  desk: { widths: [640, 960, 1280, 1760, 2360], quality: 74 },
  phone: { widths: [320, 480, 640, 780], quality: 72 },
}

/** 屏幕后面的光：缩成 20×12，直接写进网页 */
export async function glow(name: string, tone: 'dark' | 'light') {
  const data = await sharp(join(process.cwd(), 'src/assets/shots', `${exact(`${name}-${tone}-desk`) ? name : 'home'}-${tone}-desk.webp`)).resize(20, 12, { fit: 'fill' }).webp({ quality: 70 }).toBuffer()
  return `data:image/webp;base64,${data.toString('base64')}`
}

export async function glows(name: string) {
  return shot(`${name}-light-desk`) ? [{ only: 'd', url: await glow(name, 'dark') }, { only: 'l', url: await glow(name, 'light') }] : [{ only: '', url: await glow(name, 'dark') }]
}
