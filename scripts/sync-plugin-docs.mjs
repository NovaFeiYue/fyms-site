// 插件开发的四篇以公开仓库 fyms-plugins 的 docs 为准，这里不要直接改。
//   node scripts/sync-plugin-docs.mjs [分支、标签或提交号，默认 main]
import { writeFileSync } from 'node:fs'
import config from '../site.config.mjs'
const ref = process.argv[2] ?? 'main', raw = `https://raw.githubusercontent.com/NovaFeiYue/fyms-plugins/${ref}/docs/`
const pages = {
  quickstart: ['编写第一个插件', '从模板创建一个弹幕插件，修改清单，在本地调试，然后检查、打包和安装。'],
  api: ['接口参考', '插件清单、设置项、各扩展点的方法和返回值、可用的函数，以及运行时限制。'],
  permissions: ['权限说明', '插件可以访问的网站、内网、存储空间和密钥，以及升级时的权限变更。'],
  repository: ['搭建插件仓库', '生成仓库索引并发布到静态网站，让用户在插件页面直接安装和更新插件。'],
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
