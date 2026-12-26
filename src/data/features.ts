// 功能总览与五个功能页数据：全部采用平实准确的通行叫法，文档链接标题与新版文档逐一对应。

export interface Highlight {
  label: string
  text: string
}

export interface Feature {
  slug: 'video' | 'music' | 'plugins' | 'clients' | 'admin'
  name: string
  title: string
  h1: [string, string]
  lead: string
  accent: string
  accentDeep: string
  tags: string[]
  highlights: Highlight[]
  highlightKind?: 'specs' | 'protocols' | 'extensions' | 'pillars'
  facts: [string, string][]
  more: [string, string][]
}

export const features: Feature[] = [
  {
    slug: 'video',
    name: '影视',
    title: '影视管理与播放',
    h1: ['电影和剧集', '清晰归档随时播放'],
    lead: '挂载只读媒体目录，优先保留本地 NFO 与海报。支持多版本合并、外挂字幕实时校准与章节跳转，原画直接输出不转码。',
    accent: '#FF922E',
    accentDeep: '#13242C',
    tags: ['原画直出', '多版本合并', '字幕校准', '章节列表'],
    highlightKind: 'specs',
    highlights: [
      { label: '原画直接播放', text: '视频原样输出到浏览器或客户端，不进行服务器端转码' },
      { label: '本地元数据优先', text: '默认读取目录中的 NFO 和图片，手动修正后不会被覆盖' },
      { label: '多版本与分段合并', text: '同目录多分辨率自动合成一条，分段文件连续播放' },
      { label: '字幕编码与偏移', text: 'GBK 和 UTF-16 自动转为 UTF-8，支持播放时微调时间轴' },
    ],
    facts: [
      ['多版本管理', '同一部影片的 4K 与 1080p 文件放在一起时自动合并，播放前或播放中按需切换'],
      ['分段影片', '按 cd1、cd2 命名的分段视频合并为一部，全部播完后标记为已观看'],
      ['季目录规则', '多季剧集按数字季目录识别（如 第1季、Season 1），自动整理分集标题与缩略图'],
      ['字幕支持', '支持 SRT、ASS、VTT、SUP 等常见格式，GBK 和 UTF-16 编码自动转换（Big5 除外）'],
      ['弹幕显示', '安装弹幕插件并配置弹幕来源后，可在网页播放器和支持的客户端中加载弹幕'],
      ['智能片单', '按类型、年份、地区、评分和排除条件组合规则，新影片入库后自动匹配更新'],
    ],
    more: [
      ['媒体库与目录结构', 'guide/libraries/'],
      ['元数据刮削', 'guide/metadata/'],
      ['播放', 'guide/playback/'],
      ['字幕', 'guide/subtitles/'],
      ['虚拟库与智能片单', 'guide/lists/'],
    ],
  },
  {
    slug: 'music',
    name: '音乐',
    title: '本地音乐与无损播放',
    h1: ['本地无损曲库', '与影视同账号管理'],
    lead: '电影、剧集和音乐运行在同一套 FYMS 服务里。支持常见无损格式与 CUE 自动分轨、按规则生成歌单、网络电台与周期收听统计。',
    accent: '#FF427C',
    accentDeep: '#23162D',
    tags: ['无损与 CUE', '规则歌单', '网络电台', '收听统计'],
    highlightKind: 'specs',
    highlights: [
      { label: '常见格式与分轨', text: '支持 FLAC、APE、WAV、DSD 等格式，CUE 整轨自动拆分' },
      { label: '逐字歌词与翻译', text: '支持 LRC 与 TTML 逐字歌词、双语译文与罗马音' },
      { label: '规则歌单与电台', text: '可手工建单、按条件自动选歌，也支持添加网络电台地址' },
      { label: '音乐客户端协议', text: '支持 Subsonic 与 Navidrome 客户端，独立设备密码授权' },
    ],
    facts: [
      ['音频格式', '支持 MP3、FLAC、M4A、OGG、Opus、WAV、APE、DSD、WMA 等常见本地音频'],
      ['整轨 CUE', '单文件整轨专辑附带 CUE 时自动拆分成独立曲目并保留时间偏移'],
      ['元数据与待整理', '自动读取音频内嵌标签，缺少标签的文件会归入「待整理」集中补全'],
      ['交叉淡入淡出', '支持 0 到 12 秒曲目过渡设置，默认关闭直接衔接下一首'],
      ['收听记录同步', '支持按月和按年汇总播放时长与曲目，可选同步到 ListenBrainz 或 Last.fm（默认关闭）'],
      ['在线与外部音乐', '可通过插件接入其他 Subsonic 服务器，在管理后台控制是否显示入口'],
    ],
    more: [
      ['本地音乐库', 'guide/music-library/'],
      ['播放音乐', 'guide/music-listen/'],
      ['在线音乐', 'guide/music-online/'],
      ['连接音乐 App', 'guide/music-apps/'],
    ],
  },
  {
    slug: 'plugins',
    name: '插件',
    title: '插件扩展与权限隔离',
    h1: ['七类扩展能力', '独立进程安全运行'],
    lead: '弹幕、元数据刮削源、WebDAV 加密备份和 AI 模型均以插件方式提供。安装前明确展示网络访问白名单，未声明的域名会被拦截。',
    accent: '#3B82F6',
    accentDeep: '#111C35',
    tags: ['七类扩展点', '域名白名单', '纯 JS 编写', '独立进程'],
    highlightKind: 'extensions',
    highlights: [
      { label: 'danmaku', text: '弹幕来源接口' },
      { label: 'metadata', text: '元数据与海报刮削' },
      { label: 'backup.target', text: '远程加密备份目标' },
      { label: 'ai', text: '云端或本地大模型' },
      { label: 'source', text: '在线影视扩展源' },
      { label: 'music', text: '音乐来源与服务接入' },
      { label: 'account', text: '独立账号凭据存储' },
    ],
    facts: [
      ['权限隔离', '插件无法读取本地媒体文件和 FYMS 数据库，也无法读取其他插件的配置'],
      ['域名白名单', '每个插件在清单中声明访问域名，安装前逐条确认，运行时拦截未声明请求'],
      ['进程隔离', '插件在独立进程中执行，异常或崩溃后自动停止，不会影响主服务播放'],
      ['零构建开发', '使用标准 JavaScript 编写，无需安装前端打包工具，提供弹幕、刮削、备份与在线源模板'],
      ['仓库与更新', '支持接入自建插件仓库，发现新版本时提示升级，可按插件决定是否自动更新'],
      ['官方示例仓库', '官方插件接口、模板与示例托管在 GitHub 的 fyms-plugins 仓库，可直接对照改写'],
    ],
    more: [
      ['安装和管理插件', 'guide/plugins/'],
      ['插件开发概述', 'plugins/overview/'],
      ['编写第一个插件', 'plugins/quickstart/'],
      ['权限说明', 'plugins/permissions/'],
      ['搭建插件仓库', 'plugins/repository/'],
    ],
  },
  {
    slug: 'clients',
    name: '客户端',
    title: '第三方播放器与多端访问',
    h1: ['兼容主流播放器', '各端同步观看进度'],
    lead: '通过 Emby 客户端协议连接视频播放器，通过 Subsonic 协议连接音乐 App。观看进度、已观看状态与收藏在所有设备上保持同步。',
    accent: '#38A89D',
    accentDeep: '#0D2626',
    tags: ['Emby 协议', 'Subsonic 协议', '浏览器 PWA', '外部播放器'],
    highlightKind: 'protocols',
    highlights: [
      { label: '视频客户端 · Emby 协议', text: '兼容 Infuse、Yamby 与 Emby 官方网页端，共用账号与观看进度' },
      { label: '音乐客户端 · Subsonic', text: '支持 Feishin、音流、Symfonium、Tempus、Musly，每台设备独立密码' },
      { label: '浏览器直达 · 免装应用', text: '桌面、平板与手机浏览器直接访问，可添加到主屏幕全屏使用' },
    ],
    facts: [
      ['Infuse', '选择新增 Emby 服务器，填入地址与账号密码即可连接播放'],
      ['Yamby', '支持影片播放与音乐收听，可显示同步歌词'],
      ['设备专用密码', '音乐客户端默认关闭，由管理员启用后为每台设备生成独立密码，可单独吊销'],
      ['外部播放器', '网页详情页支持一键调用 PotPlayer、VLC、IINA、nPlayer 等本地播放器直接串流'],
      ['多线路地址', '家里内网与外部公网使用不同地址时，可在支持线路切换的播放器中直接配置'],
      ['协议边界', '不提供服务器端视频转码、电视直播和 Emby 专属插件接口'],
    ],
    more: [
      ['第三方播放器', 'guide/clients/'],
      ['连接音乐 App', 'guide/music-apps/'],
      ['远程访问与反向代理', 'start/remote/'],
    ],
  },
  {
    slug: 'admin',
    name: '管理',
    title: '后台管理与数据保护',
    h1: ['用户权限与备份', '统一在一个后台管理'],
    lead: '集中查看实时播放会话、配置用户媒体库权限、安排 age 加密网盘备份，并对挂载掉线提供防误删保护。',
    accent: '#6382E8',
    accentDeep: '#131B36',
    tags: ['实时会话', '用户权限', 'age 加密备份', '防误删保护'],
    highlightKind: 'pillars',
    highlights: [
      { label: '用户与限流控制', text: '按人分配媒体库访问权、并发路数与访问限额，支持从 Emby 导入账号密码' },
      { label: 'age 加密备份', text: '数据库与设置本地加密后定时上传 WebDAV 或 NAS，仅恢复密钥可解开' },
      { label: '扫库与 MCP 保护', text: '网盘掉线暂停删除并等待人工确认；AI 助手通过 MCP 仅提供查询与整理提案' },
    ],
    facts: [
      ['默认访问限额', '默认开启执行模式：每分钟 120 次请求、单 IP 240 次、最大并行 8 路，可按需调整'],
      ['远程会话控制', '可查看当前正在播放的用户与客户端，对网页端会话支持远程暂停或发提示（默认关闭）'],
      ['从 Emby 迁移', '支持直接导入现有 Emby 用户账号与密码，减少切换成本'],
      ['挂载掉线保护', '当网盘或共享目录突然清空或不可读时暂停移除记录，确认删除需手动点「是我删的」'],
      ['MCP 权限粒度', '为每把 API 密钥单独勾选可用能力并记录每次调用，不提供删除原文件的接口'],
      ['多节点协作', '支持一台主节点统一管理，多台节点分担流媒体播放'],
    ],
    more: [
      ['监控与日志', 'guide/activity/'],
      ['用户与权限', 'guide/users/'],
      ['备份与恢复', 'guide/backup/'],
      ['AI 功能与 MCP', 'guide/assistant/'],
      ['配置参考', 'guide/reference/'],
    ],
  },
]
