// 标题字体只带用到的字。简中、繁中各一份，英文和数字一份。构建以后运行：
//   node scripts/title-chars.mjs          核对字体够不够，缺字时报错
//   node scripts/title-chars.mjs --write  把用到的字写进 src/assets/fonts/*.txt，再用 scripts/fonts.py 重裁
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import config from '../site.config.mjs'
import { parse } from '../src/products.mjs'

const file = name => `src/assets/fonts/${name}.txt`
const used = { 'display-700': new Set(), 'display-tc-700': new Set(), 'latin-700': new Set('0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz.,:;-+/%×—…()[]?!&’“” ') }
const walk = dir =>
  readdirSync(dir, { withFileTypes: true }).flatMap(one =>
    one.isDirectory() ? walk(join(dir, one.name)) : one.name.endsWith('.html') ? [join(dir, one.name)] : [],
  )
const plain = text => text.replace(/<[^>]+>/g, '').replace(/&#x27;|&#39;/g, "'").replace(/&amp;/g, '&').replace(/&#?\w+;/g, ' ')

for (const path of walk('dist')) {
  if (!parse(`${config.base}/${path.slice(5).replaceAll('\\', '/')}`).ready) continue // 还没翻译的页面
  const html = readFileSync(path, 'utf8')
  // 条款和隐私说明整篇使用系统字体
  if (html.includes('<article class="notice"')) continue
  const cjk = used[/<html[^>]*lang="zh-TW"/.test(html) ? 'display-tc-700' : 'display-700']
  const docs = html.includes('starlight__sidebar') || html.includes('id="_top"')
  const found = docs
    ? html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)
    : html.matchAll(/<(?:h[123]|b\b|p class="terms")[^>]*>([\s\S]*?)<\/(?:h[123]|b|p)>/g)
  for (const [, inner] of found) {
    for (const char of plain(inner)) if (char.trim()) (char < '\u2000' || used['latin-700'].has(char) ? used['latin-700'] : cjk).add(char)
  }
}

let lack = 0
for (const [name, chars] of Object.entries(used)) {
  if (process.argv.includes('--write')) {
    writeFileSync(file(name), [...chars].sort().join('') + '\n')
    console.log(`${name}：${chars.size} 个字`)
    continue
  }
  const have = new Set(readFileSync(file(name), 'utf8'))
  const missing = [...chars].filter(char => !have.has(char))
  if (missing.length) { lack++; console.error(`标题字体 ${name} 缺这些字：${missing.join('')}。运行 --write 以后重裁`) }
}
if (lack) process.exit(1)
if (!process.argv.includes('--write')) console.log('标题用到的字，字体里都有')
