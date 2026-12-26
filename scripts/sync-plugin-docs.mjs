// 插件开发的四篇以公开仓库 fyms-plugins 的 docs 为准，这里不要直接改。
//   node scripts/sync-plugin-docs.mjs [分支、标签或提交号，默认 main]
import { writeFileSync } from 'node:fs'
import config from '../site.config.mjs'
const ref = process.argv[2] ?? 'main', raw = `https://raw.githubusercontent.com/NovaFeiYue/fyms-plugins/${ref}/docs/`
const pages = {
  quickstart: ['十分钟写一个插件', '从模板开始，写好、试跑、打包一个插件。'],
  api: ['接口参考', '清单、设置项、各个扩展点的参数和返回，以及能用的函数。'],
  permissions: ['权限说明', '插件能访问什么、不能访问什么，密钥怎么存。'],
  repository: ['建自己的插件仓库', '生成索引，放到网上，让别人在插件页里直接安装。'],
}
for (const [name, [title, description]] of Object.entries(pages)) {
  const answer = await fetch(`${raw}${name}.md`)
  if (!answer.ok) throw Error(`${name}.md 返回 ${answer.status}`)
  let text = (await answer.text()).replace(/\r/g, '').replace(/^# .*\n+/, '')
  text = text
    .replace(/\]\(\.\/(\w+)\.md(#[^)]*)?\)/g, (all, page, hash = '') => pages[page] ? `](../${page}/${hash})` : all)
    .replace(/\]\(\.\.\/([^)]+)\)/g, (all, path) => pages[path.split('/')[0]] ? all : `](${config.plugins}/tree/main/${path})`)
  writeFileSync(`src/content/docs/plugins/${name}.md`, `---\ntitle: ${title}\ndescription: ${description}\neditUrl: ${config.plugins}/blob/main/docs/${name}.md\n---\n\n${text.trimEnd()}\n`)
  console.log(name, text.length)
}
