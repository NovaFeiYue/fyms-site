import type { APIRoute } from 'astro'
import text from '../downloads/docker-compose.yml?raw'
import { fillNames } from '../names.mjs'
// 安装时下载的文件。内容和 FYMS 发布时用的一致，只有镜像地址从 site.config.mjs 里取
export const GET: APIRoute = () => new Response(fillNames(text))
