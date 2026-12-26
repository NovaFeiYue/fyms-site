// 构建以后运行：站内链接、锚点、图片和文件都在不在，noindex 对不对，有没有说错话。--external 连外部链接也查
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs'
import { join } from 'node:path'
import config from '../site.config.mjs'
// 不能出现的词不写在这里，用环境变量 WORDS 传一个正则
const words = process.env.WORDS && new RegExp(process.env.WORDS, 'i')
const root = 'dist', bad = [], outside = new Map(), pages = new Map()
const walk = dir => readdirSync(dir, { withFileTypes: true }).flatMap(one => one.isDirectory() ? walk(join(dir, one.name)) : [join(dir, one.name)])
const files = walk(root).filter(file => file.endsWith('.html'))
const decode = text => text.replace(/&amp;/g, '&').replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"')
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
}
const terms = [...pages].filter(([, { html }]) => html.includes(config.terms)).length
if (terms < 4) bad.push(`授权说明只在 ${terms} 页出现`)
if (process.argv.includes('--external')) {
  await Promise.all([...outside].filter(([href]) => /^https?:/.test(href) && !href.startsWith(config.origin + config.base)).map(async ([href, from]) => {
    try { const answer = await fetch(href, { headers: { 'User-Agent': 'Mozilla/5.0 link check' }, signal: AbortSignal.timeout(20000) }); if (answer.status >= 400 && ![403, 429].includes(answer.status)) bad.push(`${from} 外部链接 ${href} 返回 ${answer.status}`) } catch (error) { bad.push(`${from} 外部链接 ${href} ${error.message}`) }
  }))
}
console.log([...new Set(bad)].join('\n') || '没有问题')
console.log(`查了 ${pages.size} 页，${outside.size} 个外部链接`)
process.exit(bad.length ? 1 : 0)
