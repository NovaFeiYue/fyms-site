// 接口参考用到的 Scalar 的许可说明。从装好的包里读，升级后不会过期
import { readFileSync } from 'node:fs'
import type { APIRoute } from 'astro'

const read = (name: string) => readFileSync(`node_modules/@scalar/api-reference/${name}`, 'utf8').trim()

export const GET: APIRoute = () => new Response(`Scalar API Reference\nhttps://github.com/scalar/scalar\n\n${read('LICENSE')}\n\n\n${read('THIRD_PARTY_NOTICES')}\n`)
