import type { APIRoute } from 'astro'
import { config, to } from '../lib'
// 放在子目录里时，搜索引擎只看域名根目录的 robots.txt，所以真正管用的是每页的 noindex。换成自己的域名以后，这一份就生效了。
export const GET: APIRoute = () => new Response(config.released ? `User-agent: *\nAllow: /\nSitemap: ${config.origin}${to('sitemap-index.xml')}\n` : 'User-agent: *\nDisallow: /\n')
