import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'

const root = 'https://novafeiyue.github.io/'
const pages = readFileSync('pages.txt', 'utf8').trim().split(/\r?\n/)
if (new Set(pages).size !== 255 || !pages.includes('404.html')) throw Error('旧站页面清单不完整')
cpSync('public', 'dist', { recursive: true })
for (const file of pages) {
  if (!/^(?:[\w-]+\/)*(?:index|404)\.html$/.test(file)) throw Error(file)
  const dest = root + file.replace(/index\.html$/, '')
  // Pages 对未知路径返回同一个 404.html。固定域名，只去掉开头的旧项目目录。
  const target = file === '404.html'
    ? `"${root}" + location.pathname.replace(/^\\/fyms-site\\/+/, "")`
    : JSON.stringify(dest)
  const out = join('dist', file)
  mkdirSync(dirname(out), { recursive: true })
  writeFileSync(out, `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<meta name="referrer" content="no-referrer">
<title>FYMS 官网已迁移 · Site moved</title>
<link rel="canonical" href="${dest}">
<script>location.replace(${target} + location.search + location.hash)</script>
<meta http-equiv="refresh" content="0;url=${dest}">
</head>
<body><a href="${dest}">继续访问 FYMS · Continue to FYMS</a></body>
</html>
`)
}
