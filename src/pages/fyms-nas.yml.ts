import type { APIRoute } from 'astro'
import text from '../downloads/fyms-nas.yml?raw'
import { fillNames } from '../names.mjs'
// NAS 用的单文件 Compose 模板，镜像地址从 site.config.mjs 里取
export const GET: APIRoute = () => new Response(fillNames(text))
