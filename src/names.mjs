// 正文里的标记，构建时换掉：
//   %gateway%          产品名、镜像地址这些以后会改的字，值在 site.config.mjs。代码块、行内代码和链接地址里也能用
//   ⟦系统 → 授权⟧      网关界面上的名字。网关界面只有简体中文，繁中和英文先写原文再写译文，译文在 src/i18n/gateway-ui.json
//   〘有效〙            同上，用在表格里，不加引号和粗体
import { readFileSync } from 'node:fs'
import config from '../site.config.mjs'

const { gateway, image, oldImage } = config
const values = lang => ({
  gateway: gateway.name[lang],
  'gateway-image': gateway.image,
  'gateway-old-image': gateway.oldImage,
  'gateway-releases': gateway.releases,
  'gateway-issues': gateway.issues,
  'gateway-group': gateway.group,
  'fyms-image': image,
  'fyms-old-image': oldImage,
})

export const fillNames = (text, lang = 'zh-CN') => text.replace(/%([a-z]+(?:-[a-z]+)*)%/g, (all, key) => values(lang)[key] ?? all)

let ui
/** 界面名的译文，路径按「 → 」拆开逐个查 */
const translate = (name, lang) => {
  ui ??= JSON.parse(readFileSync('src/i18n/gateway-ui.json', 'utf8'))
  return name.split(' → ').map(one => {
    if (!/[\u3400-\u9fff]/.test(one)) return one
    if (!ui[one]) throw Error(`src/i18n/gateway-ui.json 里没有「${one}」`)
    return ui[one][lang === 'en' ? 1 : 0]
  }).join(' → ')
}

const text = value => ({ type: 'text', value })
const original = value => ({ type: 'mdxJsxTextElement', name: 'span', attributes: [{ type: 'mdxJsxAttribute', name: 'lang', value: 'zh-CN' }], children: [text(value)] })

/** 一段文字里的界面名换成「原文」（译文）。繁中同一页里重复出现的不再写译文 */
function label(value, lang, seen) {
  return value.split(/([⟦〘][^⟧〙]+[⟧〙])/).filter(Boolean).flatMap(part => {
    if (!/^[⟦〘]/.test(part)) return [text(part)]
    const name = part.slice(1, -1), quoted = part[0] === '⟦', own = translate(name, lang)
    if (lang === 'en') return [quoted ? { type: 'strong', children: [original(name)] } : original(name), text(` (${own})`)]
    const again = own === name || (quoted && seen.has(name))
    seen.add(name)
    return [...(quoted ? [text('「'), original(name), text('」')] : [original(name)]), ...(again ? [] : [text(`（${own}）`)])]
  })
}

const plugin = ({ fileURL }) => {
  const path = fileURL?.pathname ?? '', seen = new Set()
  const lang = path.includes('/docs/zh-hant/') ? 'zh-TW' : path.includes('/docs/en/') ? 'en' : 'zh-CN'
  const set = key => (node, ctx) => {
    const next = fillNames(node[key] ?? '', lang)
    if (next !== (node[key] ?? '')) ctx.setProperty(node, key, next)
  }
  return {
    name: 'site-names',
    text(node, ctx) {
      const next = fillNames(node.value, lang)
      if (/[⟦〘]/.test(next)) ctx.replaceNode(node, label(next, lang, seen))
      else if (next !== node.value) ctx.setProperty(node, 'value', next)
    },
    inlineCode: set('value'),
    code: set('value'),
    link: set('url'),
  }
}

/** 放在 starlight 前面，先换字，再生成标题锚点和代码高亮 */
export const names = () => ({
  name: 'site-names',
  hooks: { 'astro:config:setup': ({ config }) => { config.markdown.processor.options.mdastPlugins.unshift(plugin) } },
})
