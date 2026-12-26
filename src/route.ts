import { defineRouteMiddleware } from '@astrojs/starlight/route-data'
import { getCopy, type Locale } from './i18n'
import { localeOf, productOf } from './lib'
import { metadata } from './search'

export const onRequest = defineRouteMiddleware(context => {
  const route = context.locals.starlightRoute
  const here = context.url.pathname
  const locale = localeOf(here)
  const product = productOf(here)
  const name = (product.name as Record<Locale, string>)[locale]
  const label = (product.label as Record<Locale, string>)[locale]

  // astro.config.mjs 的侧栏最外层按产品分组，这里只留当前产品的那一组
  const group = route.sidebar.find(one => one.type === 'group' && one.label === product.id)
  if (group?.type !== 'group') throw Error(`侧栏里没有 ${product.id}`)
  route.sidebar = group.entries
  // 上一页、下一页不跨产品
  for (const way of ['prev', 'next'] as const) {
    const link = route.pagination[way]
    if (link && productOf(link.href) !== product) route.pagination[way] = undefined
  }

  const { title, description } = route.entry.data
  const page = `${title} | ${name}`
  const { links, properties, names } = metadata(here, page, description ?? '', true)
  // 保留 Starlight 的标题、图标、样式和其他扩展，只替换本站统一管理的标签。
  route.head = route.head
    .filter(({ attrs }) =>
      !['canonical', 'alternate', 'sitemap'].includes(String(attrs?.rel)) &&
      !Object.hasOwn(properties, String(attrs?.property)) && !Object.hasOwn(names, String(attrs?.name)))
    .map(one => one.tag === 'title' ? { ...one, content: page } : one)
  for (const attrs of links) route.head.push({ tag: 'link', attrs, content: '' })
  for (const [property, content] of Object.entries(properties)) route.head.push({ tag: 'meta', attrs: { property, content }, content: '' })
  for (const [key, content] of Object.entries(names)) route.head.push({ tag: 'meta', attrs: { name: key, content }, content: '' })
  // 搜索结果里标明是哪个产品的，也能按产品筛选
  const { site } = getCopy(locale)
  for (const kind of ['filter', 'meta']) route.head.push({ tag: 'meta', attrs: { [`data-pagefind-${kind}`]: `${site.product}[content]`, content: label }, content: '' })
})
