// 从网址看出是哪种语言、哪个产品。页面、构建配置和检查脚本共用
import config from '../site.config.mjs'

/** 每种语言在网址里的目录，简中在根目录 */
export const LANG_DIRS = { 'zh-CN': '', 'zh-TW': 'zh-hant/', en: 'en/' }

/** 带 base 的网址路径拆成语言、产品和剩下的路径。ready 是这个产品有没有写好这种语言 */
export function parse(pathname) {
  const rest = pathname.slice(config.base.length).replace(/^\//, '')
  const lang = Object.keys(LANG_DIRS).find(id => LANG_DIRS[id] && rest.startsWith(LANG_DIRS[id])) ?? 'zh-CN'
  const path = rest.slice(LANG_DIRS[lang].length)
  const product = config.products.find(one => one.root && path.startsWith(one.root)) ?? config.products[0]
  return { lang, path, product, ready: product.locales.includes(lang) }
}
