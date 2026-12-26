import type { Localized } from '../i18n'

// 接口参考页的文字。接口本身的说明在 public/api/openapi.<语言>.json，由 FYMS 主仓库生成，不在这里改
const text = {
  title: { 'zh-CN': 'API 参考', 'zh-TW': 'API 參考', en: 'API reference' },
  description: { 'zh-CN': 'FYMS 对外开放的接口：参数、返回内容、错误码和示例，可以直接向自己的服务器发送请求。', 'zh-TW': 'FYMS 對外開放的 API：參數、回傳內容、錯誤碼和範例，可以直接向自己的伺服器傳送請求。', en: 'FYMS’s public API: parameters, responses, errors and examples, with requests you can send to your own server.' },
  intro: { 'zh-CN': '第一次使用先看', 'zh-TW': '第一次使用請先看', en: 'New here? Start with the ' },
  start: { 'zh-CN': '快速开始', 'zh-TW': '快速開始', en: 'quick start' },
  introEnd: { 'zh-CN': '。', 'zh-TW': '。', en: '.' },
  download: { 'zh-CN': '下载 OpenAPI 文件', 'zh-TW': '下載 OpenAPI 檔案', en: 'Download the OpenAPI file' },
  version: { 'zh-CN': '对应 {version}', 'zh-TW': '對應 {version}', en: 'For {version}' },
  next: { 'zh-CN': '{latest} 之后的下一个正式版', 'zh-TW': '{latest} 之後的下一個正式版', en: 'the next stable release after {latest}' },
  connect: { 'zh-CN': '连接自己的 FYMS，在页面里试用', 'zh-TW': '連接自己的 FYMS，在頁面裡試用', en: 'Connect your FYMS server to try requests here' },
  address: { 'zh-CN': '服务器地址', 'zh-TW': '伺服器網址', en: 'Server address' },
  token: { 'zh-CN': '令牌或 API 密钥', 'zh-TW': '權杖或 API 金鑰', en: 'Token or API key' },
  optional: { 'zh-CN': '可以不填', 'zh-TW': '可以不填', en: 'Optional' },
  use: { 'zh-CN': '连接', 'zh-TW': '連接', en: 'Connect' },
  clear: { 'zh-CN': '清除', 'zh-TW': '清除', en: 'Clear' },
  privacy: { 'zh-CN': '请求由浏览器直接发送到这个地址。令牌只保留在当前页面，刷新或关闭后就没有了。写入和删除会真的执行，建议使用测试账号。', 'zh-TW': '請求由瀏覽器直接傳送到這個網址。權杖只保留在目前頁面，重新整理或關閉後就沒有了。寫入和刪除會真的執行，建議使用測試帳號。', en: 'Your browser sends requests straight to this address. The token stays on this page only and is gone when you reload or close it. Writes and deletes are real, so use a test account.' },
  loading: { 'zh-CN': '正在载入接口文档…', 'zh-TW': '正在載入 API 文件…', en: 'Loading the reference…' },
  failed: { 'zh-CN': '接口文档没有载入成功。可以刷新页面，或者下载 OpenAPI 文件。', 'zh-TW': 'API 文件沒有載入成功。可以重新整理頁面，或者下載 OpenAPI 檔案。', en: 'The reference couldn’t be loaded. Reload the page, or download the OpenAPI file.' },
  noscript: { 'zh-CN': '下面是接口列表。启用 JavaScript 后可以查看参数和试用。', 'zh-TW': '下面是 API 清單。啟用 JavaScript 後可以查看參數和試用。', en: 'Below is the list of endpoints. Turn on JavaScript to see parameters and try requests.' },
  connecting: { 'zh-CN': '正在连接…', 'zh-TW': '正在連接…', en: 'Connecting…' },
  connected: { 'zh-CN': '已连接：{name}，版本 {version}', 'zh-TW': '已連接：{name}，版本 {version}', en: 'Connected: {name}, version {version}' },
  signedIn: { 'zh-CN': '，用户 {user}', 'zh-TW': '，使用者 {user}', en: ', signed in as {user}' },
  keyOk: { 'zh-CN': '，API 密钥有效', 'zh-TW': '，API 金鑰有效', en: ', API key accepted' },
  tokenBad: { 'zh-CN': '服务器能连接，但令牌无效或已经过期。', 'zh-TW': '伺服器能連接，但權杖無效或已經過期。', en: 'The server answers, but the token is invalid or has expired.' },
  badAddress: { 'zh-CN': '地址要以 http:// 或 https:// 开头，不要带用户名、密码和参数。', 'zh-TW': '網址要以 http:// 或 https:// 開頭，不要帶使用者名稱、密碼和參數。', en: 'The address must start with http:// or https://, without a username, password or query.' },
  notFyms: { 'zh-CN': '这个地址有响应，但不是 FYMS。', 'zh-TW': '這個網址有回應，但不是 FYMS。', en: 'Something answers at this address, but it isn’t FYMS.' },
  mixed: { 'zh-CN': '本页是 https，浏览器会拦下发往 http 地址的请求。请改用服务器的 https 地址，或者下载 OpenAPI 文件，在本机的工具里打开。', 'zh-TW': '本頁是 https，瀏覽器會攔下傳往 http 網址的請求。請改用伺服器的 https 網址，或者下載 OpenAPI 檔案，在本機的工具裡開啟。', en: 'This page uses https, so the browser blocks requests to http addresses. Use your server’s https address, or download the OpenAPI file and open it in a tool on your computer.' },
  unreachable: { 'zh-CN': '连不上。请检查地址和端口，确认这台设备能打开它。使用反向代理时，确认代理没有去掉跨域响应头。浏览器询问是否允许访问本地网络时，选择允许。', 'zh-TW': '連不上。請檢查網址和連接埠，確認這台裝置能開啟它。使用反向代理時，確認代理沒有去掉跨網域回應標頭。瀏覽器詢問是否允許存取區域網路時，請選擇允許。', en: 'Can’t reach the server. Check the address and port, and that this device can open it. If you use a reverse proxy, make sure it keeps the CORS headers. If the browser asks to access your local network, allow it.' },
  first: { 'zh-CN': '还没有连接服务器。先在页面上方填写地址，再发送请求。', 'zh-TW': '還沒有連接伺服器。請先在頁面上方填寫網址，再傳送請求。', en: 'No server connected yet. Enter the address at the top of the page, then send the request.' },
  noPatch: { 'zh-CN': 'PATCH 请求不能在浏览器里试用，请复制 curl 命令运行。', 'zh-TW': 'PATCH 請求不能在瀏覽器裡試用，請複製 curl 命令執行。', en: 'PATCH requests can’t be sent from the browser. Copy the curl command instead.' },
} satisfies Record<string, Localized>

export type ApiText = Record<keyof typeof text, string>
export const apiText = (locale: keyof Localized) => Object.fromEntries(Object.entries(text).map(([key, value]) => [key, value[locale]])) as ApiText
