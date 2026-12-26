// 「试一下」的规则：地址怎么算对，请求能不能发，发不出去怎么说。不碰页面，方便单独测试（scripts/check-api.mjs）

/** 还没有填地址时，示例里显示的占位地址。发往它的请求一律拦下 */
export const PLACEHOLDER = 'https://fyms.example.com'

/** 整理用户填的地址，不能用时返回空 */
export function normalizeAddress(input: string): string {
  let url: URL
  try { url = new URL(input.trim()) } catch { return '' }
  if (!/^https?:$/.test(url.protocol) || url.username || url.password || url.search || url.hash) return ''
  return (url.origin + url.pathname).replace(/\/+$/, '').replace(/\/(emby|web)$/i, '')
}

const LOOPBACK = /^(localhost|.+\.localhost|127(\.\d+){3}|\[::1\])$/i
const PRIVATE = /^(10(\.\d+){3}|192\.168(\.\d+){2}|172\.(1[6-9]|2\d|3[01])(\.\d+){2}|169\.254(\.\d+){2}|\[f[cd][0-9a-f]{2}:.*\]|\[fe80:.*\]|.+\.(local|lan|home\.arpa)|[^.:]+)$/i

/**
 * https 页面请求这个地址会怎样：
 * ok 可以发；local 是局域网的 http，新版 Chrome 问过用户后放行，别的浏览器会拦；blocked 一定会拦
 */
export function reach(page: { protocol: string }, address: string): 'ok' | 'local' | 'blocked' {
  const { protocol, hostname } = new URL(address)
  if (page.protocol !== 'https:' || protocol === 'https:' || LOOPBACK.test(hostname)) return 'ok'
  return PRIVATE.test(hostname) ? 'local' : 'blocked'
}

/** 这个请求能不能发：只允许发往用户填的服务器 */
export const sendable = (target: string, address: string) => !!address && (target + '/').startsWith(address + '/')
