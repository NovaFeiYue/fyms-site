// 接口参考页的规则：地址怎么整理，请求发给谁，什么时候拦下。Node 24 直接读 .ts。文件本身也查一遍
import { readFileSync } from 'node:fs'
import { normalizeAddress, PLACEHOLDER, reach, refuse } from '../src/scripts/api-connect.ts'

const bad = []
const same = (name, got, want) => { if (got !== want) bad.push(`${name}：得到「${got}」，应该是「${want}」`) }
for (const [input, want] of [
  ['https://fyms.example.com', 'https://fyms.example.com'], [' https://fyms.example.com/ ', 'https://fyms.example.com'], ['http://192.0.2.5:8961/emby/', 'http://192.0.2.5:8961'],
  ['https://example.com/media/', 'https://example.com/media'], ['fyms.example.com', ''], ['ftp://example.com', ''], ['javascript:alert(1)', ''], ['https://name:pass@example.com', ''], ['https://example.com/?api_key=1', ''], ['', ''],
]) same(`地址 ${input}`, normalizeAddress(input), want)
const secure = { protocol: 'https:' }
for (const [address, want] of [
  ['https://fyms.example.com', 'ok'], ['http://127.0.0.1:8961', 'ok'], ['http://localhost:8961', 'ok'], ['http://192.168.1.2:8961', 'local'], ['http://10.0.0.2', 'local'], ['http://172.20.0.2', 'local'],
  ['http://nas.local:8961', 'local'], ['http://nas:8961', 'local'], ['http://172.40.0.2', 'blocked'], ['http://192.0.2.5', 'blocked'], ['http://fyms.example.com', 'blocked'],
]) same(`https 页面到 ${address}`, reach(secure, address), want)
same('http 页面', reach({ protocol: 'http:' }, 'http://192.0.2.5'), 'ok')
for (const [target, method, address, want] of [
  [`${PLACEHOLDER}/Users/Public`, 'GET', '', 'first'], ['https://novafeiyue.github.io/Users', 'GET', '', 'first'], ['https://a.example.com/x', 'GET', 'https://a.example.com', ''],
  ['https://a.example.com.evil.example.net/x', 'GET', 'https://a.example.com', 'first'], ['https://b.example.com/x', 'POST', 'https://a.example.com', 'first'],
  ['https://example.com/media2/x', 'GET', 'https://example.com/media', 'first'], ['https://a.example.com/x', 'PATCH', 'https://a.example.com', 'noPatch'],
]) same(`${method} ${target}，服务器 ${address || '没填'}`, refuse(target, method, address), want)

const files = Object.fromEntries(['zh-CN', 'zh-TW', 'en'].map(lang => [lang, JSON.parse(readFileSync(`public/api/openapi.${lang}.json`, 'utf8'))]))
const shape = spec => Object.entries(spec.paths).flatMap(([path, item]) => Object.entries(item).map(([method, one]) => `${method} ${path} ${one.tags[0]} ${one.operationId}`)).sort().join('\n')
for (const lang of ['zh-TW', 'en']) same(`${lang} 的接口和固定链接`, shape(files[lang]) === shape(files['zh-CN']), true)
for (const [lang, spec] of Object.entries(files)) {
  same(`${lang} 里的默认服务器`, spec.servers, undefined)
  const links = new Set(Object.values(spec.paths).flatMap(item => Object.values(item).map(one => `#tag/${one.tags[0]}/${one.operationId}`)))
  for (const [, link] of JSON.stringify(spec).matchAll(/\]\((#tag\/[^)]+)\)/g)) if (!links.has(link)) bad.push(`${lang} 里的链接 ${link} 没有对应的接口`)
}
console.log(bad.join('\n') || `接口参考：${shape(files['zh-CN']).split('\n').length} 个接口，规则都对`)
process.exit(bad.length ? 1 : 0)
