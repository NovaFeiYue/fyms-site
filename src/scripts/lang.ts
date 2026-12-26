// 记住用户选过的语言，或者关掉过提示。只存在浏览器里，存不了就算了
const KEY = 'fyms-site-lang'
export function rememberLang(value: string) {
  try { localStorage.setItem(KEY, value) } catch { /* 不能用本地存储 */ }
}
export function rememberedLang() {
  try { return localStorage.getItem(KEY) } catch { return null }
}
/** 浏览器语言对应网站的哪种语言 */
export function browserLang() {
  const lang = (navigator.languages?.[0] ?? navigator.language ?? '').toLowerCase()
  if (!lang) return null
  if (!lang.startsWith('zh')) return 'en'
  return /hant|tw|hk|mo/.test(lang) ? 'zh-TW' : 'zh-CN'
}
