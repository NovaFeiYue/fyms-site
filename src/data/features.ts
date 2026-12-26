// 功能页的内容。每页各有自己的节奏与展示块：
// wide 整屏带漫射光，side 图文并列（手机端优先展示原生手机图），duo 双图画廊，phones 手机组，code 代码与截图并置。
export interface ShotSpec { name: string; alt: string; focus?: 'modal' | 'full' }
export interface Block {
  kind: 'wide' | 'side' | 'duo' | 'phones' | 'code'
  h: string
  p: string
  points?: string[]
  shots: ShotSpec[]
  duoItems?: { title: string; desc: string; shot: ShotSpec }[]
  snippet?: { file: string; body: string }
  flow?: string[]
  link?: [string, string]
}
export interface Highlight { label: string; text: string }
export interface Feature {
  slug: string
  index: string
  name: string
  title: string
  h1: string[]
  lead: string
  tags: string[]
  preview: { mode: 'desk'; name: string } | { mode: 'phones'; names: [string, string] }
  highlights: Highlight[]
  highlightKind?: 'specs' | 'protocols' | 'extensions' | 'pillars'
  blocks: Block[]
  more: [string, string][]
  facts: [string, string][]
}

export const features: Feature[] = [
  {
    slug: 'video', index: '01', name: '影视', title: '看片',
    h1: ['电影和剧集，', '摆好了等你挑'],
    lead: '把文件夹接进来，海报、简介、看到哪里都有。首页怎么摆，每个人自己选。',
    tags: ['原画直出', 'NFO 优先', '章节跳过', '智能片单'],
    preview: { mode: 'desk', name: 'rows' },
    highlightKind: 'specs',
    highlights: [
      { label: '原画直接播放', text: '不转码，画质不打折' },
      { label: '本地 NFO 优先', text: '默认不动已有资料' },
      { label: '多版本合并', text: '同目录按命名规则合为一部' },
      { label: '字幕编码转换', text: 'GBK 字幕送出前转为 UTF-8' },
    ],
    blocks: [
      {
        kind: 'wide', h: '看到一半的，都在这里等着',
        p: '继续观看、收藏、每个库新到的，一行一行排好。换一台设备打开，也是从那里接着看。',
        shots: [{ name: 'rows', alt: '首页往下滑，一行继续观看，一行收藏的影片' }],
      },
      {
        kind: 'side', h: '一整面海报墙',
        p: '按类型、地区、年份、评分、演员筛，或者直接搜。',
        points: ['横向、瀑布流、大图、背景墙，几种排法', '海报大小能调', '筛好的条件能存成片单'],
        shots: [{ name: 'movies', alt: '电影页，两排影片海报' }],
      },
      {
        kind: 'side', h: '你的 NFO 和海报，不会被动',
        p: '文件夹里已经有的直接用。没有的，打开自动刮削去找。认错了，换一个匹配就行。',
        points: ['能看到每部片问了哪些来源、为什么没认出来', '一个来源连不上，自动换下一个', '手动选过的，以后不会改回去'],
        shots: [{ name: 'detail', alt: '影片《春》的详情页，海报、简介和剧照都来自文件夹里的 NFO 和图片' }],
        link: ['资料和海报', 'guide/metadata/'],
      },
      {
        kind: 'wide', h: '跳到想看的那一章',
        p: '片源带章节的，进度条会分段，点一下就到。标了片头片尾的，可以自动跳过。',
        shots: [{ name: 'chapters', alt: '网页播放器打开章节列表，正在播放《辛特尔》' }],
      },
      {
        kind: 'side', h: '写好条件，片单自己更新',
        p: '类型、年份、地区、评分随便组合，新片入库，符合的自动进来。',
        points: ['不想要的能排除', '右边马上看到有哪些', '接了 AI 模型，可以用一句话写条件'],
        shots: [{ name: 'smart', alt: '智能片单，左边写条件，右边是符合的影片海报' }],
        link: ['片单和首页', 'guide/lists/'],
      },
    ],
    facts: [
      ['多版本', '1080p 和 4K 放在一个文件夹里，合成一部，播放时再选'],
      ['分段影片', 'cd1、cd2 归成一部，每段看完才算看过'],
      ['字幕', 'SRT、ASS、VTT、SUP 等。GBK 自动转换，对不上的能调偏移'],
      ['为你推荐', '按每个人看过的推荐，默认关'],
      ['弹幕', '装上插件就有，别的播放器也能看'],
      ['直接播放', '原样送给设备，不转码，画质不打折'],
    ],
    more: [['媒体库和文件夹', 'guide/libraries/'], ['播放', 'guide/playback/'], ['字幕', 'guide/subtitles/']],
  },
  {
    slug: 'music', index: '02', name: '音乐', title: '听歌',
    h1: ['自己的唱片，', '也有个好地方放'],
    lead: '和影片装在同一个 FYMS 里，用同一个账号。本地的歌、电台，还有插件接进来的，合在一起听。',
    tags: ['无损与 CUE', '逐字歌词', '收听统计', 'Subsonic App'],
    preview: { mode: 'desk', name: 'now' },
    highlightKind: 'specs',
    highlights: [
      { label: '常见格式与整轨', text: 'FLAC、APE、DSD，CUE 自动分轨' },
      { label: '逐字歌词与翻译', text: 'TTML 与增强 LRC，点句即播' },
      { label: '歌单与网络电台', text: '手工建单、按规则选歌，也能听电台' },
      { label: '独立音乐 App', text: '支持 Subsonic 与 Navidrome 客户端' },
    ],
    blocks: [
      {
        kind: 'wide', h: '歌词一个字一个字亮起来',
        p: '翻译跟在原文下面。点一句，就从那句开始放。',
        shots: [{ name: 'now', alt: '正在播放 Josh Woodward 的 Shade，逐字歌词配中文翻译' }],
      },
      {
        kind: 'duo', h: '封面摆开来，听多久也有数',
        p: '最近添加、最近播放与每月每年的收听统计都在同一处；没有标签的歌按文件夹认，统计还能生成图片分享。',
        shots: [],
        duoItems: [
          {
            title: '封面与曲库',
            desc: '最近添加、最近播放、常听的歌手，打开就看得到。支持拼音首字母检索，简体繁体算同一位歌手。',
            shot: { name: 'music', alt: '音乐首页，最近添加的专辑封面和最近播放的歌' },
          },
          {
            title: '月度与年度统计',
            desc: '最常听的歌、常听的歌手、连着听了几天，每月每年各有一份。可同步到 ListenBrainz、Last.fm（默认关）。',
            shot: { name: 'stats', alt: '收听统计，本月的时长和每天的柱状图' },
          },
        ],
        link: ['本地音乐库', 'guide/music-library/'],
      },
      {
        kind: 'phones', h: '手机上也顺手',
        p: '网页就能听，也能用 Feishin、音流、Symfonium 这些音乐 App 连上来，歌单和收藏是同一份。',
        shots: [
          { name: 'music', alt: '手机上的音乐首页' },
          { name: 'now', alt: '手机上的歌词' },
          { name: 'stats', alt: '手机上的收听统计' },
        ],
        link: ['听歌 App', 'guide/music-apps/'],
      },
    ],
    facts: [
      ['格式', 'MP3、FLAC、M4A、OGG、Opus、WAV、APE、DSD、WMA 等'],
      ['CUE', '一整张 CD 一个文件的，自动分成一首首'],
      ['歌词文件', 'LRC、TTML，或者文件里自带的'],
      ['淡入淡出', '0 到 12 秒，默认两首直接接上'],
      ['智能歌单', '按规则自己选歌'],
      ['网络电台', '填地址就能听，也能在「发现」里挑'],
    ],
    more: [['在网页里听歌', 'guide/music-listen/'], ['在线音乐', 'guide/music-online/'], ['听歌 App', 'guide/music-apps/']],
  },
  {
    slug: 'plugins', index: '03', name: '插件', title: '插件',
    h1: ['要什么功能，', '装什么插件'],
    lead: '弹幕、资料来源、网盘备份、AI 翻译，都是插件。不装就没有，界面上不会多出一堆用不到的东西。',
    tags: ['7 种扩展点', '权限先确认', '纯 JS 编写', '独立进程'],
    preview: { mode: 'desk', name: 'plugins' },
    highlightKind: 'extensions',
    highlights: [
      { label: 'danmaku', text: '弹幕来源' },
      { label: 'metadata', text: '资料与海报' },
      { label: 'backup.target', text: '加密网盘备份' },
      { label: 'ai', text: '云端或本地模型' },
      { label: 'source', text: '在线影视引擎' },
      { label: 'music', text: '音乐服务器与来源' },
      { label: 'account', text: '独立账号凭据' },
    ],
    blocks: [
      {
        kind: 'wide', h: '装上、打开、填好，就能用',
        p: '分好了类，开关就在卡片上。有新版本会提示，也可以给信得过的打开自动升级。',
        shots: [{ name: 'plugins', alt: '插件页，每个插件一张卡片，右边是开关' }],
      },
      {
        kind: 'side', h: '装之前，先看清楚',
        p: '每个插件都要写明会访问哪些网站，安装前列给你看。没写的，它访问不了。',
        points: ['读不到你的文件和数据库', '读不到别的插件的设置', '出错会自己停下，不拖累播放'],
        shots: [{ name: 'install', focus: 'modal', alt: '安装插件前的确认，列着它会访问的网站' }],
        link: ['使用插件', 'guide/plugins/'],
      },
      {
        kind: 'code', h: '自己写一个',
        p: '一个文件夹，两个文件，写普通的 JavaScript。不用装依赖，也不用构建。一条命令试跑，一条命令打包。',
        points: ['有弹幕、刮削源、备份、在线源四个模板', '出错或崩溃在独立进程里隔离', '放到网上，别人就能在插件页里装'],
        snippet: {
          file: 'my-danmaku/main.js',
          body: `definePlugin({
  danmaku: {
    match(q) {
      // 按 q.title / q.year / q.season / q.episode 匹配分集
      return { ok: true, data: { items: findEpisode(q) } }
    },
    search(q)   { /* 其余方法从简：返回 { ok: true, data: { items: 作品[] } } */ },
    episodes(q) { /* 返回 { ok: true, data: { items: 分集[] } } */ },
    fetch(q) {
      const xml = http.fetch(url.resolve(config.catalog, q.episodeId)).body
      const comments = parseComments(html.parse(xml))
      return { ok: true, data: { comments }, cache: { store: 'disk', maxAgeSec: 86400 } }
    },
  },
  test() { return { ok: true, data: { message: '连接正常' } } },
})`,
        },
        shots: [{ name: 'discover', focus: 'full', alt: '插件页的发现，列着可以安装的插件' }],
        link: ['十分钟写一个插件', 'plugins/quickstart/'],
      },
    ],
    facts: [
      ['弹幕', '兼容弹弹play 的服务器'],
      ['资料', '豆瓣、番组计划自带，TVDB、Fanart 可选'],
      ['备份', '加密以后存到 WebDAV 网盘或 NAS'],
      ['AI', '接云端的模型，或者自己架的 Ollama'],
      ['音乐服务器', 'Navidrome 等支持 Subsonic 的，和 Jellyfin'],
      ['源码公开', '官方插件都在 GitHub 上，MIT 许可证'],
    ],
    more: [['使用插件', 'guide/plugins/'], ['插件开发', 'plugins/overview/']],
  },
  {
    slug: 'clients', index: '04', name: '客户端', title: '客户端兼容',
    h1: ['手上的播放器，', '接着用'],
    lead: 'FYMS 兼容 Emby 客户端。在播放器里选 Emby，填上地址和账号，看到哪里、收藏了什么，都和网页是同一份。',
    tags: ['Emby 协议', 'Subsonic 音乐', '网页 PWA', '外部播放器'],
    preview: { mode: 'phones', names: ['home', 'now'] },
    highlightKind: 'protocols',
    highlights: [
      { label: '看片 · Emby 客户端', text: 'Infuse、Yamby、Emby 官方网页端，进度与收藏与网页同步。' },
      { label: '听歌 · Subsonic / Navidrome', text: 'Feishin、音流、Symfonium、Tempus、Musly，每台设备独立密码。' },
      { label: '免装 App · 浏览器直达', text: '手机、平板、电脑浏览器打开即可看片听歌，支持添加到主屏幕。' },
    ],
    blocks: [
      {
        kind: 'phones', h: '不装 App，也能看',
        p: '用手机浏览器打开就行，还能添加到主屏幕，像 App 一样点开。',
        shots: [
          { name: 'home', alt: '手机上的首页' },
          { name: 'detail', alt: '手机上的影片详情' },
          { name: 'player', alt: '手机上的播放器' },
        ],
      },
      {
        kind: 'side', h: '听歌 App 另有一条路',
        p: '支持 Subsonic 和 Navidrome 的音乐 App 都能连。每台设备一个专用密码，手机丢了，只作废那一个。',
        points: ['Feishin、音流、Symfonium、Tempus、Musly 实际用过', '选好 App 就能看到每一项填什么', '默认关，管理员打开才能连'],
        shots: [{ name: 'apps', focus: 'full', alt: '连接音乐 App 的页面，选好 App 就告诉你每一项填什么' }],
        link: ['听歌 App', 'guide/music-apps/'],
      },
    ],
    facts: [
      ['Infuse', '看片'],
      ['Yamby', '看片和听歌，有歌词'],
      ['Emby 官方网页端', '登录、看片、听歌'],
      ['外部播放器', '从网页一键交给 PotPlayer、VLC、IINA、nPlayer 等'],
      ['几个地址', '家里和外面用不同地址的，支持切换线路的播放器能直接选'],
      ['不支持的', '视频转码、电视直播和 Emby 的插件'],
    ],
    more: [['连接播放器', 'guide/clients/'], ['从别的设备访问', 'start/remote/']],
  },
  {
    slug: 'admin', index: '05', name: '管理', title: '后台管理',
    h1: ['谁在看什么，', '你心里有数'],
    lead: '账号、备份、任务、统计，都在一个后台里。手机上也能操作。',
    tags: ['独立账号权限', 'age 加密备份', '实时观测', 'MCP 提案'],
    preview: { mode: 'desk', name: 'overview' },
    highlightKind: 'pillars',
    highlights: [
      { label: '细粒度权限', text: '每人独立进度、可看媒体库、同时播放路数与流量限额，可从 Emby 导入账号和密码。' },
      { label: '加密网盘备份', text: '用标准 age 格式加密后上传 WebDAV 或 NAS，只有恢复密钥能解开。' },
      { label: '可控 AI 助手', text: '通过 MCP 逐项授权只读或提案能力，每次调用都有记录，没有删除文件的权限。' },
    ],
    blocks: [
      {
        kind: 'wide', h: '打开就知道有没有事',
        p: '要处理的列在最上面，下面是现在在放什么、今天用了多少流量、最近七天看了多少。',
        shots: [{ name: 'overview', alt: '后台工作台，上面是待办，下面是数字和趋势图' }],
      },
      {
        kind: 'side', h: '一人一个账号',
        p: '每个人的进度、收藏、歌单是分开的。能看哪些库、同时能放几路，单独设。',
        points: ['从 Emby 导入用户，密码不变', '能限制频率和流量，能封禁', '要不要让大家自己改密码，你来定'],
        shots: [{ name: 'users', focus: 'modal', alt: '编辑用户，选择他能看的媒体库' }],
        link: ['账号和权限', 'guide/users/'],
      },
      {
        kind: 'side', h: '备份加密后，再送出去',
        p: '定时存到网盘或 NAS，只有你手里的恢复密钥能打开。换一台机器，照着恢复就行。',
        flow: ['配置与观看记录', '本地 age 加密', 'WebDAV / NAS', '恢复密钥独立保管'],
        points: ['没有确认传完整，不会删旧的', '失败了会重试，还会提醒你', '文件是标准的 age 格式，不用 FYMS 也能打开'],
        shots: [{ name: 'backup', focus: 'full', alt: '备份与恢复页，有网盘备份计划和备份历史' }],
        link: ['备份和恢复', 'guide/backup/'],
      },
      {
        kind: 'side', h: '让 AI 帮忙，但删不了东西',
        p: '支持 MCP 的 AI 工具可以来查库、看统计、提整理建议。要不要执行，由你逐个点。',
        points: ['能力一项一项勾', '每次调用都有记录', '没有删除文件的能力'],
        shots: [{ name: 'mcp', focus: 'modal', alt: '密钥与 AI 页，给一把密钥勾选能力' }],
        link: ['AI 和助手', 'guide/assistant/'],
      },
    ],
    facts: [
      ['远程控制', '网页上放的能远程暂停、发消息，默认关'],
      ['通知', '新片入库、播放、备份失败，发到你填的网址'],
      ['只读密钥', '给看板和统计程序用，改不了东西'],
      ['挂载掉线', '网盘突然空了也不会误删，等你确认'],
      ['健康检查', '镜像自带，docker ps 就能看到'],
      ['几台机器', '可以一台管理，几台一起播放'],
    ],
    more: [['谁在看什么', 'guide/activity/'], ['备份和恢复', 'guide/backup/'], ['配置参考', 'guide/reference/']],
  },
]
