import { defineRouteMiddleware } from '@astrojs/starlight/route-data'
import config from '../site.config.mjs'
import { getCopy, LOCALES } from './i18n'
import { localeOf, to } from './lib'

export const onRequest = defineRouteMiddleware(context => {
  const route = context.locals.starlightRoute
  const locale = localeOf(context.url.pathname)
  const meta = (property: string, content: string) => ({ tag: 'meta' as const, attrs: { property, content }, content: '' })
  route.head.push(
    meta('og:image', config.origin + to(LOCALES[locale].share)),
    meta('og:image:alt', getCopy(locale).site.shareAlt),
  )
  // 还不能收录时没有站点地图，把 Starlight 自动加的那个标签也去掉
  if (!config.released) route.head = route.head.filter(one => one.attrs?.rel !== 'sitemap')
})
