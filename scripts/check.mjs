// 构建以后运行：站内链接、锚点、图片和文件都在不在，noindex 对不对，三种语言齐不齐，有没有漏翻。--external 连外部链接也查
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs'
import { join } from 'node:path'
import config from '../site.config.mjs'
// 不能出现的词不写在这里，用环境变量 WORDS 传一个正则
const words = process.env.WORDS && new RegExp(process.env.WORDS, 'i')
const root = 'dist', bad = [], outside = new Map(), pages = new Map()
const walk = dir => readdirSync(dir, { withFileTypes: true }).flatMap(one => one.isDirectory() ? walk(join(dir, one.name)) : [join(dir, one.name)])
const files = walk(root).filter(file => file.endsWith('.html'))
const decode = text => text.replace(/&amp;/g, '&').replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"')

// 语言：网址里的目录对 html 的 lang
const LANGS = { '': 'zh-CN', 'zh-hant/': 'zh-TW', 'en/': 'en' }
const split = url => { const path = url.slice(config.base.length + 1), dir = Object.keys(LANGS).find(one => one && path.startsWith(one)) ?? ''; return [dir, path.slice(dir.length)] }
// 三种语言已统一采用新版一镜到底首页，标题层级完全一致
const DIFFERENT = []
const simplified = new Set(readFileSync('scripts/simplified.txt', 'utf8').trim())
// 大陆说法。繁中里出现就是漏翻
const mainland = /視頻|軟件|硬件|網絡(?!卡)|信息|默認|服務器|用戶(?!端)|設置|登錄|質量|文檔|插件|菜單|鼠標|屏幕|數據(?!機)|緩存|內存|磁盤|硬盤|網盤|端口|域名(?!稱)|反饋|刮削|元數據|字符|字節|歌單|劇集/
// 本来就要写原文的：[页面, 文字]。命令行工具只有简中输出，FYMS 按这几个简体字识别文件夹，「音流」是 App 的名字
const VERBATIM = [
  ['plugins/quickstart/', /请求|返回|字节|连接正常，目录里有 1 部作品|示例剧|用法：fyms plugin|错误|提醒/g],
  ['guide/libraries/', /「特别篇」/g],
  ['plugins/api/', /「(?:动画|动漫|番剧)」/g],
  ['guide/music-apps/', /音流/g],
]

for (const file of files) {
  const html = readFileSync(file, 'utf8'), url = `${config.base}/${file.slice(root.length + 1).replaceAll('\\', '/').replace(/index\.html$/, '')}`
  pages.set(url, { html, ids: new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(match => decode(match[1]))) })
}
const exists = path => { const file = join(root, decodeURIComponent(path.slice(config.base.length))); return existsSync(file) && (statSync(file).isFile() || existsSync(join(file, 'index.html'))) }
for (const [url, { html, ids }] of pages) {
  const say = text => bad.push(`${url} ${text}`)
  const body = html.replace(/<script[\s\S]*?<\/script>/g, '')
  const links = [...body.matchAll(/\s(?:href|src)="([^"]*)"/g)].map(match => decode(match[1])).concat([...body.matchAll(/\s(?:srcset|imagesrcset)="([^"]*)"/g)].flatMap(match => match[1].split(/,\s+/).map(one => one.trim().split(' ')[0])))
  for (const link of links) {
    if (/^(data|mailto):/.test(link)) continue
    if (link === '' || link === '#') { say('有空链接'); continue }
    const to = new URL(link, config.origin + url)
    if (to.origin !== config.origin || !to.pathname.startsWith(config.base + '/')) { if (!outside.has(to.href)) outside.set(to.href, url); continue }
    if (!exists(to.pathname)) { say(`链接打不开 ${link}`); continue }
    if (to.hash) { const target = to.pathname === url ? { ids } : pages.get(to.pathname); if (target && !target.ids.has(decodeURIComponent(to.hash.slice(1)))) say(`没有这个锚点 ${link}`) }
    if (!to.pathname.endsWith('/') && !/\.[a-z0-9]+$/.test(to.pathname)) say(`少了末尾的斜杠 ${link}`)
  }
  if (/name="robots" content="noindex/.test(html) === config.released) say(config.released ? '已发布，却还有 noindex' : '没有 noindex')
  if ((html.match(/<h1[\s>]/g) ?? []).length !== 1) say('一页要有一个 h1')
  if (/<img(?![^>]*\salt)/.test(body)) say('图片没有 alt')
  for (const need of ['<title>', 'name="description"', 'property="og:image"', 'rel="canonical"']) if (!html.includes(need)) say(`缺 ${need}`)
  const text = body.replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ')
  if (words && words.test(text)) say(`出现了「${text.match(words)[0]}」`)

  // ---- 语言 ----
  const [dir, path] = split(url), missing = /^404(\.html|\/)$/.test(path)
  if (!html.includes(`<html lang="${LANGS[dir]}"`)) say(`lang 应该是 ${LANGS[dir]}`)
  if (!missing) {
    for (const lang of [...Object.values(LANGS), 'x-default']) if ((html.match(new RegExp(`hreflang="${lang}" href="https:`, 'g')) ?? []).length !== 1) say(`hreflang ${lang} 要有一个`)
    if (!dir) {
      const shape = page => [...page.html.matchAll(/<h([1-4])[\s>]/g)].map(match => match[1]).join('')
      for (const other of Object.keys(LANGS).filter(Boolean)) {
        const twin = pages.get(`${config.base}/${other}${path}`)
        if (!twin) say(`没有 ${LANGS[other]} 的页面`)
        else if (!DIFFERENT.includes(path) && shape(twin) !== shape({ html })) say(`${LANGS[other]} 的标题数量或层级不一样`)
      }
    }
  }
  if (!dir) continue
  // 切换语言用的链接和提示本来就是别的语言，先去掉。页面数据和属性里的文字也要看
  const own = html.replace(/<aside class="lang-hint[\s\S]*?<\/aside>/g, '').replace(/<a [^>]*data-lang="[\s\S]*?<\/a>/g, '').replace(/<link rel="alternate"[^>]*>/g, '').replace(/<style[\s\S]*?<\/style>/g, '')
  for (const [, href] of own.matchAll(/<a [^>]*?href="([^"#]+)/g)) {
    const to = new URL(decode(href), config.origin + url)
    if (to.origin === config.origin && to.pathname.startsWith(config.base + '/') && !to.pathname.startsWith(`${config.base}/${dir}`) && !/\.\w+$/.test(to.pathname)) say(`链接到了别的语言 ${href}`)
  }
  let read = decode(own.replace(/<script(?! id="fyms|[^>]*type="application\/json")[\s\S]*?<\/script>/g, '').replace(/<(?:div|span)[^>]*class="(?:ec-line|code)"[^>]*>/g, '\n').replace(/<\/?(?:span|a|em|strong|code|mark)\b[^>]*>/g, ''))
  for (const [page, one] of VERBATIM) if (page === path) read = read.replace(one, '')
  const chars = dir === 'en/' ? read.match(/[\u3400-\u9fff\u3001\u3002\uff01-\uff5e]+/g) : [...read].filter(char => simplified.has(char))
  if (chars?.length) say(`漏翻：${[...new Set(chars)].slice(0, 12).join(' ')}`)
  const term = dir === 'zh-hant/' && read.match(new RegExp(`.{0,8}(${mainland.source}).{0,8}`))
  if (term) say(`大陆说法：${term[0].trim()}`)
}
const terms = [...pages].filter(([, { html }]) => /免费使用|免費使用|Free to use/.test(html)).length
if (terms < pages.size) bad.push(`授权说明只在 ${terms} 页出现`)
if (process.argv.includes('--external')) {
  await Promise.all([...outside].filter(([href]) => /^https?:/.test(href) && !href.startsWith(config.origin + config.base)).map(async ([href, from]) => {
    try { const answer = await fetch(href, { headers: { 'User-Agent': 'Mozilla/5.0 link check' }, signal: AbortSignal.timeout(20000) }); if (answer.status >= 400 && ![403, 429].includes(answer.status)) bad.push(`${from} 外部链接 ${href} 返回 ${answer.status}`) } catch (error) { bad.push(`${from} 外部链接 ${href} ${error.message}`) }
  }))
}
console.log([...new Set(bad)].join('\n') || '没有问题')
console.log(`查了 ${pages.size} 页，${outside.size} 个外部链接`)
process.exit(bad.length ? 1 : 0)
