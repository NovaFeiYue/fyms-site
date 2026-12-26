import { en } from './en'
import { gateway as gatewayEn } from './en/gateway'
import { zhCN, type Copy } from './zh-CN'
import { gateway, type GatewayCopy } from './zh-CN/gateway'
import { zhTW } from './zh-TW'
import { gateway as gatewayTW } from './zh-TW/gateway'

/** 语言编号同时用作 html 的 lang */
export type Locale = 'zh-CN' | 'zh-TW' | 'en'
export type Localized = Record<Locale, string>

/** path 是这种语言在网址里的目录，简中在根目录。hint 是请用这种语言的人切换过来的提示 */
export const LOCALES: Record<Locale, { path: string; name: string; og: string; hint: string; close: string }> = {
  'zh-CN': { path: '', name: '简体中文', og: 'zh_CN', hint: '查看简体中文版', close: '关闭' },
  'zh-TW': { path: 'zh-hant/', name: '繁體中文', og: 'zh_TW', hint: '查看繁體中文版', close: '關閉' },
  en: { path: 'en/', name: 'English', og: 'en_US', hint: 'View this page in English', close: 'Close' },
}
export const localeIds = Object.keys(LOCALES) as Locale[]
/** 除简中以外的语言，给 src/pages/[lang]/ 下的页面用 */
export const langPaths = localeIds.filter(id => LOCALES[id].path).map(id => ({ params: { lang: LOCALES[id].path.slice(0, -1) }, props: { locale: id } }))

const copies: Record<Locale, Copy> = { 'zh-CN': zhCN, 'zh-TW': zhTW, en }
export const getCopy = (locale: Locale) => copies[locale]

/** 网关的文字。写好一种语言就加在这里，并在 site.config.mjs 的 products 里加上这种语言 */
const gateways: Partial<Record<Locale, GatewayCopy>> = { 'zh-CN': gateway, 'zh-TW': gatewayTW, en: gatewayEn }
export const getGateway = (locale: Locale) => gateways[locale] ?? gateway
/** 网关有译文的语言，给 src/pages/[lang]/gateway/ 用 */
export const gatewayPaths = langPaths.filter(({ props }) => gateways[props.locale])

/** 标题分两行写。接成一句时，英文中间要补空格 */
export const joinLines = (lines: string[], locale: Locale) => lines.join(locale === 'en' ? ' ' : '')

export const featureSlugs = zhCN.features.pages.map(page => page.slug)
/** 每个功能页的强调色和暗部底色 */
export const FEATURE_COLORS: Record<string, [string, string]> = {
  video: ['#FF922E', '#13242C'],
  music: ['#FF427C', '#23162D'],
  plugins: ['#3B82F6', '#111C35'],
  clients: ['#38A89D', '#0D2626'],
  admin: ['#6382E8', '#131B36'],
}
