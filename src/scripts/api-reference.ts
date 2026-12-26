// 接口参考页。Scalar 和它的样式只在这一页加载，不从外部取任何文件
import type { ApiText } from '../data/api-text'
import { fill } from '../i18n/format'
import { normalizeAddress, PLACEHOLDER, reach, refuse } from './api-connect'

const host = document.querySelector<HTMLElement>('[data-api-reference]')!
const form = document.querySelector<HTMLFormElement>('[data-api-connect]')!
const text = JSON.parse(host.dataset.text!) as ApiText
const field = (name: string) => form.querySelector<HTMLInputElement>(`[data-api-${name}]`)!
const status = form.querySelector<HTMLElement>('[data-api-status]')!
const say = (message: string, kind: 'ok' | 'bad' | '' = '') => {
  status.hidden = !message
  status.textContent = message
  status.dataset.kind = kind
}

// 只在内存里，刷新就没有了
let address = '', token = ''

/** 局域网的 http 地址要告诉 Chrome 一声，它才会去问用户，而不是直接当成不安全的内容拦下 */
const options = (init: RequestInit = {}): RequestInit =>
  ({ ...init, credentials: 'omit', referrerPolicy: 'no-referrer', ...(address && reach(location, address) === 'local' ? { targetAddressSpace: 'local' } : {}) })
const whyFailed = () => (reach(location, address) === 'ok' ? text.unreachable : reach(location, address) === 'local' ? `${text.mixed} ${text.unreachable}` : text.mixed)

/** Scalar 发的请求都从这里走：文档自己的文件照常取，其余只能去用户填的服务器 */
async function send(input: string | URL | Request, init?: RequestInit) {
  const request = input instanceof Request ? input : undefined
  const target = request?.url ?? new URL(String(input), location.href).href
  if (target === new URL(host.dataset.spec!, location.href).href) return fetch(input, init)
  const reason = refuse(target, init?.method ?? request?.method ?? 'GET', address)
  if (reason) {
    say(text[reason], 'bad')
    form.scrollIntoView({ block: 'center' })
    if (reason === 'first') field('address').focus({ preventScroll: true })
    throw new Error(text[reason])
  }
  try {
    return await fetch(input, options(init))
  } catch (error) {
    if ((error as Error).name === 'AbortError') throw error
    say(whyFailed(), 'bad')
    throw new Error(whyFailed())
  }
}

const clients = { shell: ['curl'], js: ['fetch'], python: ['requests'], go: ['native'] }
const dark = () => document.documentElement.dataset.theme !== 'light'
const settings = () => ({
  url: host.dataset.spec!,
  customFetch: send,
  servers: [{ url: address || PLACEHOLDER }],
  authentication: { preferredSecurityScheme: 'Token', securitySchemes: { Token: { value: token }, EmbyAuthorization: { value: '' } } },
  localization: { locale: host.dataset.locale },
  // 固定链接用接口编号，换语言、改标题都不变
  generateOperationSlug: ({ operationId, method, path }: { operationId?: string; method: string; path: string }) => operationId ?? `${method}${path}`,
  httpClients: Object.entries(clients).flatMap(([language, names]) => names.map(name => `${language}/${name}`)),
  featuredClients: ['shell/curl', 'js/fetch', 'python/requests', 'go/native'],
  hideModels: true,
  defaultHttpClient: { targetKey: 'shell', clientKey: 'curl' },
  forceDarkModeState: dark() ? 'dark' : 'light',
  hideDarkModeToggle: true,
  searchHotKey: 'j', // K 是文档搜索
  theme: 'none',
  withDefaultFonts: false,
  documentDownloadType: 'none',
  defaultOpenFirstTag: true,
  // 不存令牌，不统计，不出现 Scalar 自己的服务
  persistAuth: false,
  persistSelectedClient: false,
  telemetry: false,
  hideClientButton: true,
  hideOpenInAiLinks: true,
  showDeveloperTools: 'never',
  showToolbar: 'never',
  mcp: { disabled: true },
  agent: { disabled: true },
})

async function start() {
  const [{ createApiReference }] = await Promise.all([import('@scalar/api-reference'), import('@scalar/api-reference/style.css')])
  const target = document.createElement('div')
  target.className = 'api-scalar'
  const app = createApiReference(target, settings() as Parameters<typeof createApiReference>[1])
  host.replaceChildren(target)
  // 移到正文容器外面，文档的标题和表格样式才不会套到 Scalar 上
  host.closest('.sl-markdown-content')?.after(host)
  form.hidden = false
  const refresh = () => app.updateConfiguration(settings() as Parameters<typeof app.updateConfiguration>[0])
  new MutationObserver(refresh).observe(document.documentElement, { attributeFilter: ['data-theme'] })

  form.addEventListener('submit', async event => {
    event.preventDefault()
    const next = normalizeAddress(field('address').value)
    if (!next) return say(text.badAddress, 'bad')
    address = next
    token = field('token').value.trim()
    refresh()
    say(text.connecting)
    try {
      const info = await fetch(`${address}/System/Info/Public`, options()).then(answer => answer.json(), () => { throw new Error('offline') }).catch(error => {
        if (error.message === 'offline') throw error
        return {}
      })
      if (!info.ServerName || !info.Version) return say(text.notFyms, 'bad')
      let who = ''
      if (token) {
        // API 密钥不属于任何用户，/Users/Me 会当成无效，先用两种都认的接口判断
        const ask = (path: string) => fetch(address + path, options({ headers: { 'X-Emby-Token': token } }))
        const [allowed, me] = await Promise.all([ask('/System/Info'), ask('/Users/Me')])
        if (allowed.status === 401) return say(text.tokenBad, 'bad')
        who = me.ok ? fill(text.signedIn, { user: (await me.json()).Name }) : text.keyOk
      }
      say(fill(text.connected, { name: info.ServerName, version: info.Version }) + who, 'ok')
    } catch {
      say(whyFailed(), 'bad')
    }
  })
  form.querySelector('[data-api-clear]')!.addEventListener('click', () => {
    address = token = ''
    form.reset()
    say('')
    refresh()
  })
}

start().catch(error => {
  console.error(error)
  const loading = host.querySelector<HTMLElement>('[data-api-loading]')
  if (loading) loading.textContent = text.failed
})
