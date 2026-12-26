// 标题字体只带用到的字。构建以后运行：
//   node scripts/title-chars.mjs          核对字体够不够，缺字时报错
//   node scripts/title-chars.mjs --write  把用到的字写进 src/assets/fonts/display-700.txt，再用 scripts/fonts.py 重裁
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const list = 'src/assets/fonts/display-700.txt'
const used = new Set()
const walk = dir =>
  readdirSync(dir, { withFileTypes: true }).flatMap(one =>
    one.isDirectory() ? walk(join(dir, one.name)) : one.name.endsWith('.html') ? [join(dir, one.name)] : [],
  )

for (const file of walk('dist')) {
  const html = readFileSync(file, 'utf8')
  const docs = html.includes('starlight__sidebar') || html.includes('id="_top"')
  const found = docs
    ? html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)
    : html.matchAll(/<(?:h[123]|b\b|p class="terms")[^>]*>([\s\S]*?)<\/(?:h[123]|b|p)>/g)
  for (const [, inner] of found) {
    for (const char of inner.replace(/<[^>]+>/g, '').replace(/&#?\w+;/g, ' ')) {
      if (char.trim()) used.add(char)
    }
  }
}

for (const char of '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz') used.add(char)

const now = [...used].sort().join('')
if (process.argv.includes('--write')) {
  writeFileSync(list, now + '\n')
  console.log(`${used.size} 个字`)
} else {
  const have = new Set(readFileSync(list, 'utf8').trim())
  const lack = [...used].filter(char => !have.has(char))
  if (lack.length) {
    console.error(`标题字体缺这些字：${lack.join('')}。运行 --write 以后重裁`)
    process.exit(1)
  }
  console.log(`标题用到 ${used.size} 个字，字体里都有`)
}
