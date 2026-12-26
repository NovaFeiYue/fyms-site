// 记住用户选过的语言，或者关掉过提示。只存在浏览器里，存不了就算了
export const KEY = 'fyms-site-lang'
export function rememberLang(value: string) {
  try { localStorage.setItem(KEY, value) } catch { /* 不能用本地存储 */ }
}
export function rememberedLang() {
  try { return localStorage.getItem(KEY) } catch { return null }
}
/** 浏览器语言对应网站的哪种语言。写明 Hans 的是简体，例如 zh-Hans-HK */
export function siteLang(lang: string) {
  if (!/^zh(?![a-z])/i.test(lang)) return 'en'
  return /[-_](hant|tw|hk|mo)/i.test(lang) && !/hans/i.test(lang) ? 'zh-TW' : 'zh-CN'
}
export function browserLang() {
  const lang = navigator.languages?.[0] ?? navigator.language
  return lang ? siteLang(lang) : null
}

/**
 * 打开根网址首页时，换到选过的语言，没选过就按浏览器语言。
 * 整段转成文字放在 <head> 最前面，所以只能用参数，不能用这个文件里的其他东西。homes 是另外两种语言的首页
 */
export function openHome(pick: typeof siteLang, key: string, homes: Record<string, string>) {
  // 爬虫留在简中，不然简中首页收录不到。CUBOT 是手机牌子，不算
  if (/(?:[^u]|[^c]u)bot|crawl|spider|slurp|google-|googleother|bingpreview|externalhit|ia_archiver|lighthouse/i.test(navigator.userAgent)) return
  // 后退回到这里，说明刚才看的就是简中
  if ((performance.getEntriesByType?.('navigation')[0] as PerformanceNavigationTiming)?.type === 'back_forward') return
  let lang: string | null = null
  try { lang = localStorage.getItem(key) } catch { /* 不能用本地存储 */ }
  if (lang !== 'zh-CN' && !homes[lang!]) {
    // 另外两种语言的页面上，只有切换器会通到这里。没记下来也算选了简中，例如用右键打开
    if (Object.values(homes).some(home => document.referrer.startsWith(location.origin + home))) return
    lang = pick(navigator.languages?.[0] ?? navigator.language ?? '')
  }
  if (!homes[lang!]) return
  // 浏览器一般到这里就不再往下解析。万一还在解析，也不要闪一下简中
  const style = document.createElement('style')
  style.textContent = 'body{display:none!important}'
  document.head.append(style)
  location.replace(homes[lang!] + location.search + location.hash)
}
