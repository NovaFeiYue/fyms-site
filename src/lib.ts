import config from '../site.config.mjs'
import { LOCALES, localeIds, type Locale } from './i18n'

/** 站内地址，带上子目录。图片、下载文件不分语言，用这个 */
export const to = (path = '') => `${config.base}/${path}`.replace(/(?<!:)\/{2,}/g, '/')
/** 某种语言里的页面地址 */
export const linkTo = (locale: Locale) => (path = '') => to(LOCALES[locale].path + path)

/** 从网址看出是哪种语言 */
export const localeOf = (pathname: string): Locale =>
  localeIds.find(id => LOCALES[id].path && pathname.startsWith(to(LOCALES[id].path))) ?? 'zh-CN'
/** 同一页在各种语言里的地址。404 没有对应的页面，给首页 */
export function alternates(pathname: string) {
  const path = pathname.slice(linkTo(localeOf(pathname))().length).replace(/^404(\.html|\/)?$/, '')
  return localeIds.map(id => ({ id, name: LOCALES[id].name, href: linkTo(id)(path) }))
}

export { config }
