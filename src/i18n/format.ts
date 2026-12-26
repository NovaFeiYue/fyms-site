// 数字和时间的写法，页面和浏览器里的脚本共用
import type { Locale } from '.'

export const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ''))

const pad = (value: number) => String(value).padStart(2, '0')

/** 1:02:40 或 18:20 */
export function clock(seconds: number) {
  const whole = Math.max(0, Math.floor(seconds))
  const rest = `${pad(Math.floor(whole / 60) % 60)}:${pad(whole % 60)}`
  return whole >= 3600 ? `${Math.floor(whole / 3600)}:${rest}` : rest
}

/** 歌曲时长 3:38 */
export const songTime = (seconds: number) => `${Math.floor(seconds / 60)}:${pad(Math.floor(seconds) % 60)}`

/** 3 小时 20 分钟。和 FYMS 一样，满 100 小时只写小时 */
export function durationParts(minutes: number): { hours: number; minutes: number } {
  const hours = Math.floor(minutes / 60)
  return { hours, minutes: hours >= 100 ? 0 : minutes % 60 }
}
export function duration(minutes: number, locale: Locale) {
  const { hours, minutes: rest } = durationParts(minutes)
  const [h, m] = { 'zh-CN': [' 小时', ' 分钟'], 'zh-TW': [' 小時', ' 分鐘'], en: [' h', ' min'] }[locale]
  return [hours && `${hours}${h}`, (rest || !hours) && `${rest}${m}`].filter(Boolean).join(' ')
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
export const dayName = (month: number, day: number, locale: Locale) =>
  locale === 'en' ? `${MONTHS[month - 1]} ${day}` : `${month} 月 ${day} 日`
export const monthName = (year: number, month: number, locale: Locale) =>
  locale === 'en' ? `${MONTHS[month - 1]} ${year}` : `${year} 年 ${month} 月`

export const gigabytes = (value: number) => `${value.toFixed(1)} GB`
export const megabits = (value: number) => `${value.toFixed(value >= 10 ? 0 : 1)} Mbps`
