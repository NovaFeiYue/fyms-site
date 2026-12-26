import { defineRouteMiddleware } from '@astrojs/starlight/route-data'
import config from '../site.config.mjs'
// 还不能收录时没有站点地图，把 Starlight 自动加的那个标签也去掉
export const onRequest = defineRouteMiddleware(context => {
  if (config.released) return
  const route = context.locals.starlightRoute
  route.head = route.head.filter(one => one.attrs?.rel !== 'sitemap')
})
