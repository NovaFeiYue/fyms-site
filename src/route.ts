import { defineRouteMiddleware } from '@astrojs/starlight/route-data'
import { metadata } from './search'

export const onRequest = defineRouteMiddleware(context => {
  const route = context.locals.starlightRoute
  const { title, description } = route.entry.data
  const { links, properties, names } = metadata(context.url.pathname, `${title} | FYMS`, description ?? '', true)
  // 保留 Starlight 的标题、图标、样式和其他扩展，只替换本站统一管理的标签。
  route.head = route.head.filter(({ attrs }) =>
    !['canonical', 'alternate', 'sitemap'].includes(String(attrs?.rel)) &&
    !Object.hasOwn(properties, String(attrs?.property)) && !Object.hasOwn(names, String(attrs?.name)))
  for (const attrs of links) route.head.push({ tag: 'link', attrs, content: '' })
  for (const [property, content] of Object.entries(properties)) route.head.push({ tag: 'meta', attrs: { property, content }, content: '' })
  for (const [name, content] of Object.entries(names)) route.head.push({ tag: 'meta', attrs: { name, content }, content: '' })
})
