// 构建以后运行：打开首页时该显示哪种语言。取出页面里真正的脚本，在模拟的浏览器里跑，记着历史记录
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import vm from 'node:vm'
import config from '../site.config.mjs'

const ROOT = config.base + '/', TW = ROOT + 'zh-hant/', EN = ROOT + 'en/', bad = []
const read = path => readFileSync(join('dist', path.slice(ROOT.length), 'index.html'), 'utf8')
const find = html => html.match(/<script>([^<]*location\.replace[\s\S]*?)<\/script>/)
const same = (what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) bad.push(`${what}：应该是 ${JSON.stringify(want)}，实际是 ${JSON.stringify(got)}`) }

// ---- 页面 ----
const home = read(ROOT), script = find(home)?.[1] ?? ''
if (!/<head>\s*<meta charset="utf-8">\s*<script>[^<]*location\.replace/.test(home)) bad.push('换语言的脚本要在 <head> 最前面，紧跟 charset')
for (const path of [TW, EN, ROOT + 'features/', ROOT + 'start/install/', EN + 'start/install/']) if (find(read(path))) bad.push(`${path} 不该换语言`)
for (const path of [ROOT, TW, EN]) {
  if (read(path).includes('data-lang-hint')) bad.push(`${path} 不该有语言提示`)
  if (!read(path).includes(`hreflang="x-default" href="${config.origin}${EN}"`)) bad.push(`${path} 的 x-default 要指向英文首页`)
  for (const [lang, to] of [['zh-CN', ROOT], ['zh-TW', TW], ['en', EN]]) if (!new RegExp(`<a href="${to}"[^>]*data-lang="${lang}"`).test(read(path))) bad.push(`${path} 的切换器里没有 ${lang}`)
}
for (const path of [ROOT + 'features/', ROOT + 'start/install/']) if (!read(path).includes('data-lang-hint')) bad.push(`${path} 要保留语言提示`)

// ---- 模拟的浏览器 ----
const Chrome = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36'
class Browser {
  history = ['about:blank']; at = 0; saved = {}
  constructor(languages, { agent = Chrome, blocked = false } = {}) { Object.assign(this, { languages, agent, blocked }) }
  get url() { return this.history[this.at] }
  load(type, referrer = '') {
    const page = new URL(this.url), self = this
    this.hidden = false
    if (page.origin !== config.origin || page.pathname !== ROOT) return this
    let next
    vm.runInNewContext(script, {
      navigator: { languages: this.languages, language: this.languages?.[0], userAgent: this.agent },
      performance: { getEntriesByType: () => [{ type }] },
      get localStorage() { if (self.blocked) throw Error('不能用'); return { getItem: key => (self.key = key, self.saved[key] ?? null) } },
      document: { referrer, createElement: () => ({}), head: { append: style => { this.hidden = /body\{display:none/.test(style.textContent) } } },
      location: { origin: page.origin, search: page.search, hash: page.hash, replace: to => { next = new URL(to, page).href } },
    })
    if (!next) return this
    if (!this.hidden) bad.push(`跳到 ${next} 之前没有藏起简中`)
    this.history[this.at] = next
    this.hops = (this.hops ?? 0) + 1
    if (this.hops > 5) throw Error('来回跳')
    return this.load('navigate', referrer)
  }
  open(path, referrer) { this.hops = 0; this.history = [...this.history.slice(0, ++this.at), new URL(path, config.origin).href]; return this.load('navigate', referrer) }
  /** 点站内的链接，或者从别的网站点进来 */
  follow(path) { return this.open(path, this.url) }
  back() { this.at--; return this.load('back_forward') }
  /** 点切换器。noted 为 false 是用右键打开，没记下来 */
  pick(lang, noted = true) { if (noted && !this.blocked) this.saved[this.key ?? 'fyms-site-lang'] = lang; return this.follow({ 'zh-CN': ROOT, 'zh-TW': TW, en: EN }[lang]) }
  get path() { return this.url.replace(config.origin, '') }
}
const start = (languages, options) => new Browser(languages, options).open(ROOT)

// 各种浏览器语言，没选过
for (const [want, list] of [
  [TW, ['zh-TW', 'zh-HK', 'zh-MO', 'zh-Hant', 'zh-Hant-TW', 'zh-Hant-HK', 'ZH-tw']],
  [ROOT, ['zh', 'zh-CN', 'zh-SG', 'zh-Hans', 'zh-Hans-CN', 'zh-Hans-HK']],
  [EN, ['en', 'en-US', 'ja', 'ko-KR', 'fr-FR', 'de', 'yue', 'zha']],
]) for (const lang of list) same(`浏览器语言 ${lang}`, start([lang]).path, want)
same('英文在前，中文在后', start(['en-US', 'zh-CN']).path, EN)
same('简中在前，英文在后', start(['zh-CN', 'en']).path, ROOT)
same('读不到浏览器语言', start([]).path, EN)
same('保留查询参数和 #', new Browser(['en']).open(ROOT + '?a=1&b=%E4%B8%AD#player').path, EN + '?a=1&b=%E4%B8%AD#player')

// 选过的
for (const lang of ['zh-CN', 'zh-TW', 'en']) for (const own of ['zh-CN', 'zh-TW', 'en-US']) {
  const one = start([own]).pick(lang), want = { 'zh-CN': ROOT, 'zh-TW': TW, en: EN }[lang]
  same(`浏览器是 ${own}，选了 ${lang}`, one.path, want)
  same(`浏览器是 ${own}，选了 ${lang}，再打开根网址`, one.open(ROOT).path, want)
}
{ const one = new Browser(['en']); one.saved['fyms-site-lang'] = 'closed'; same('只是关掉过语言提示，不算选过', one.open(ROOT).path, EN) }
same('没记下来，从英文页打开简中', start(['en']).pick('zh-CN', false).path, ROOT)
same('不能用本地存储，选了简中', start(['en'], { blocked: true }).pick('zh-CN').path, ROOT)
same('不能用本地存储，没选过', start(['en'], { blocked: true }).path, EN)

// 站内回首页，去本语言的首页。浏览器语言、以前选过的语言都不管
for (const [dir, want] of [['', ROOT], ['zh-hant/', TW], ['en/', EN]]) for (const page of ['start/install/', 'features/']) {
  const links = [...read(ROOT + dir + page).matchAll(/<a\s[^>]*?href="([^"#?]*)/g)].map(match => match[1])
  if (!links.includes(want)) bad.push(`${ROOT + dir + page} 没有回 ${want} 的链接`)
  for (const own of ['zh-CN', 'zh-TW', 'en-US']) for (const saved of [null, 'closed', 'zh-CN', 'zh-TW', 'en']) {
    const one = new Browser([own]); if (saved) one.saved['fyms-site-lang'] = saved
    same(`浏览器是 ${own}，选过 ${saved}，在 ${dir + page} 点标志`, one.open(ROOT + dir + page).follow(want).path, want)
  }
}
{
  const one = new Browser(['en']).open(ROOT + 'start/install/').follow(ROOT)
  same('点标志后刷新', one.load('reload', config.origin + ROOT + 'start/install/').path, ROOT)
  same('点标志后重新打开根网址，还是按浏览器', one.open(ROOT).path, EN)
}
for (const from of ['https://www.google.com/', ...(config.base ? [config.origin + '/', config.origin + '/other/'] : [])]) same(`从 ${from} 点进来`, new Browser(['en']).open(from).follow(ROOT).path, EN)

// 直接打开某种语言
for (const path of [TW, EN]) for (const lang of ['zh-CN', 'zh-TW', 'en']) same(`浏览器是 ${lang}，直接打开 ${path}`, new Browser([lang]).open(path).path, path)

// 后退
{
  const one = new Browser(['en']).open('https://example.com/').open(ROOT)
  same('跳转不多留一条历史记录', one.history.slice(1), ['https://example.com/', config.origin + EN])
  same('后退回到来的地方', one.back().url, 'https://example.com/')
  const two = start(['en']).pick('zh-CN')
  same('选了简中再后退', two.back().path, EN)
  const three = start(['zh-CN']).pick('en')
  same('从简中选了英文再后退', three.back().path, ROOT)
}

// 爬虫
for (const agent of ['Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)', 'Mozilla/5.0 (compatible; Google-InspectionTool/1.0;)', 'GoogleOther', 'Mozilla/5.0 (compatible; bingbot/2.0)', 'Mozilla/5.0 (compatible; Baiduspider/2.0)', 'Sogou web spider/4.0', 'Mozilla/5.0 (compatible; YandexBot/3.0)', 'DuckDuckBot/1.1', 'Mozilla/5.0 (Applebot/0.1)', 'Mozilla/5.0 (compatible; YouBot/1.0)', 'facebookexternalhit/1.1']) same(`爬虫 ${agent}`, start(['en-US'], { agent }).path, ROOT)
same('CUBOT 手机不是爬虫', start(['en'], { agent: 'Mozilla/5.0 (Linux; Android 13; CUBOT X70) Chrome/140.0.0.0 Mobile Safari/537.36' }).path, EN)

// 切换器记的和首页读的要是同一个名字
const key = start(['en']).key
if (!readdirSync('dist/_astro').some(name => name.endsWith('.js') && readFileSync(join('dist/_astro', name), 'utf8').includes(key))) bad.push(`切换器没有用 ${key} 记住选择`)

console.log(bad.join('\n') || '首页语言没有问题')
process.exit(bad.length ? 1 : 0)
