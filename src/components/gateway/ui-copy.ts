import type { Locale } from '../../i18n'
import config from '../../../site.config.mjs'

// 网关产品页交互演示的界面微文案（随 locale 切换，核心事实与文案仍来自各语言 gateway.ts）
export interface GatewayUiCopy {
  sceneLabels: [string, string, string, string, string, string, string]
  scrollHint: string
  pathNodes: {
    player: string
    gateway: string
    server: string
    storage: string
    directBadge: string
    redirect302: string
    apiLookup: string
  }
  failover: {
    statusNormal: string
    statusFailover: string
    statusSwitching: string
    btnCutPrimary: string
    btnRestorePrimary: string
  }
  limits: {
    heading: string
    modeObserve: string
    modeEnforce: string
    observeHint: string
    enforceHint: string
    tierNormal: string
    tierWhitelist: string
    overPrefix: string
    withinLabel: string
    capUnit: string
    streams: Array<{
      name: string
      client: string
      tier: 'normal' | 'whitelist'
      rawMbps: number
      capMbps: number
    }>
  }
  observe: {
    liveBadge: string
    refreshBtn: string
    justRefreshed: string
    latencyTitle: string
    latencyParts: [string, string, string]
    successRateLabel: string
    sessions: Array<{
      title: string
      yearOrEp: string
      quality: string
      client: string
      backend: string
      routeKind: string
      latencyMs: number
      via: 'direct' | 'backup'
    }>
  }
  ecosystem: {
    tabIslands: string
    tabStorage: string
    tabPair: string
    islandHint: string
    islandMore: string
    islands: Array<{ id: string; landmark: string; storageIdx: number; rayIndex: number }>
  }
  install: {
    heading: string
    copy: string
    copied: string
    cmdLabel: string
  }
}

const UI_COPY: Record<Locale, GatewayUiCopy> = {
  'zh-CN': {
    sceneLabels: ['开场', '五步光路', '主备改道', '限速与封禁', '实时监控', '存储与配合', '破晓安装'],
    scrollHint: '向下滚动',
    pathNodes: {
      player: '播放器',
      gateway: config.gateway.name['zh-CN'],
      server: 'FYMS / Emby',
      storage: '存储',
      directBadge: '视频直接从存储流向播放器',
      redirect302: '302 直链',
      apiLookup: 'API 查路径',
    },
    failover: {
      statusNormal: '主用在线，这次播放走主用直链',
      statusFailover: '主用取不到直链，这次播放改走备用',
      statusSwitching: '主用取直链失败，正在改向备用棱镜',
      btnCutPrimary: '关掉主用存储，看它改道',
      btnRestorePrimary: '恢复主用存储',
    },
    limits: {
      heading: '限速与封禁',
      modeObserve: '观察模式',
      modeEnforce: '执行限速',
      observeHint: '仅统计各用户速率并标出超出部分，不改变实际播放速度',
      enforceHint: '普通用户 5 MB/s、白名单 10 MB/s，超出后只降速，不断开',
      tierNormal: '普通 5 MB/s',
      tierWhitelist: '白名单 10 MB/s',
      overPrefix: '超出',
      withinLabel: '未超限',
      capUnit: 'MB/s',
      streams: [
        { name: '客厅电视', client: '盐湖校音日', tier: 'whitelist', rawMbps: 16.4, capMbps: 10.0 },
        { name: '平板客户端', client: '蓝流织灯', tier: 'normal', rawMbps: 12.8, capMbps: 5.0 },
        { name: '手机端', client: '潮灯值夜簿', tier: 'normal', rawMbps: 8.4, capMbps: 5.0 },
        { name: '桌面播放器', client: '盐湖校音日', tier: 'whitelist', rawMbps: 6.2, capMbps: 10.0 },
      ],
    },
    observe: {
      liveBadge: '每 5 秒刷新',
      refreshBtn: '立即刷新',
      justRefreshed: '已刷新',
      latencyTitle: '302 链路各步耗时',
      latencyParts: ['查询路径', '匹配规则', '取直链'],
      successRateLabel: '302 成功率',
      sessions: [
        { title: '盐湖校音日', yearOrEp: '2025', quality: '4K HDR', client: '客厅设备', backend: 'S3 对象存储', routeKind: '直链', latencyMs: 18, via: 'direct' },
        { title: '潮灯值夜簿', yearOrEp: 'S01E04', quality: '1080p', client: '移动客户端', backend: '123 网盘', routeKind: '备用切换', latencyMs: 42, via: 'backup' },
        { title: '蓝流织灯', yearOrEp: '2022', quality: '4K', client: '桌面播放器', backend: '阿里云 CDN', routeKind: '直链', latencyMs: 14, via: 'direct' },
      ],
    },
    ecosystem: {
      tabIslands: '常用存储',
      tabStorage: '全部 9 种',
      tabPair: '与 FYMS、Emby 配合',
      islandHint: '点击光路末端的岛屿，查看对应存储的分流方式',
      islandMore: '查看配置文档',
      islands: [
        { id: 'obs', landmark: '天文台', storageIdx: 0, rayIndex: 0 },
        { id: 'gh', landmark: '温室', storageIdx: 1, rayIndex: 1 },
        { id: 'bell', landmark: '钟楼', storageIdx: 3, rayIndex: 2 },
        { id: 'boat', landmark: '船屋', storageIdx: 7, rayIndex: 3 },
      ],
    },
    install: {
      heading: '安装与激活',
      copy: '复制',
      copied: '已复制',
      cmdLabel: '启动命令',
    },
  },
  'zh-TW': {
    sceneLabels: ['開場', '五步光路', '主備改道', '限速與封鎖', '即時監控', '儲存與搭配', '破曉安裝'],
    scrollHint: '向下捲動',
    pathNodes: {
      player: '播放器',
      gateway: config.gateway.name['zh-TW'],
      server: 'FYMS / Emby',
      storage: '儲存空間',
      directBadge: '影片直接從儲存空間流向播放器',
      redirect302: '302 直連',
      apiLookup: 'API 查路徑',
    },
    failover: {
      statusNormal: '主用在線，這次播放走主用直連',
      statusFailover: '主用取不到直接連結，這次播放改走備用',
      statusSwitching: '主用取直接連結失敗，正在改向備用稜鏡',
      btnCutPrimary: '關掉主用儲存，看它改道',
      btnRestorePrimary: '恢復主用儲存',
    },
    limits: {
      heading: '限速與封鎖',
      modeObserve: '觀察模式',
      modeEnforce: '執行限速',
      observeHint: '僅統計各使用者速率並標出超出部分，不改變實際播放速度',
      enforceHint: '一般使用者 5 MB/s、白名單 10 MB/s，超出後只降速，不斷開',
      tierNormal: '一般 5 MB/s',
      tierWhitelist: '白名單 10 MB/s',
      overPrefix: '超出',
      withinLabel: '未超限',
      capUnit: 'MB/s',
      streams: [
        { name: '客廳電視', client: '鹽湖校音日', tier: 'whitelist', rawMbps: 16.4, capMbps: 10.0 },
        { name: '平板用戶端', client: '藍流織燈', tier: 'normal', rawMbps: 12.8, capMbps: 5.0 },
        { name: '手機端', client: '潮燈值夜簿', tier: 'normal', rawMbps: 8.4, capMbps: 5.0 },
        { name: '桌面播放器', client: '鹽湖校音日', tier: 'whitelist', rawMbps: 6.2, capMbps: 10.0 },
      ],
    },
    observe: {
      liveBadge: '每 5 秒重新整理',
      refreshBtn: '立即重新整理',
      justRefreshed: '已更新',
      latencyTitle: '302 鏈路各步耗時',
      latencyParts: ['查詢路徑', '比對規則', '取直接連結'],
      successRateLabel: '302 成功率',
      sessions: [
        { title: '鹽湖校音日', yearOrEp: '2025', quality: '4K HDR', client: '客廳裝置', backend: 'S3 物件儲存', routeKind: '直連', latencyMs: 18, via: 'direct' },
        { title: '潮燈值夜簿', yearOrEp: 'S01E04', quality: '1080p', client: '行動用戶端', backend: '123 雲端硬碟', routeKind: '備用切換', latencyMs: 42, via: 'backup' },
        { title: '藍流織燈', yearOrEp: '2022', quality: '4K', client: '桌面播放器', backend: '阿里雲 CDN', routeKind: '直連', latencyMs: 14, via: 'direct' },
      ],
    },
    ecosystem: {
      tabIslands: '常用儲存',
      tabStorage: '全部 9 種',
      tabPair: '與 FYMS、Emby 搭配',
      islandHint: '點選光路末端的島嶼，檢視對應儲存空間的分流方式',
      islandMore: '檢視設定文件',
      islands: [
        { id: 'obs', landmark: '天文台', storageIdx: 0, rayIndex: 0 },
        { id: 'gh', landmark: '溫室', storageIdx: 1, rayIndex: 1 },
        { id: 'bell', landmark: '鐘樓', storageIdx: 3, rayIndex: 2 },
        { id: 'boat', landmark: '船屋', storageIdx: 7, rayIndex: 3 },
      ],
    },
    install: {
      heading: '安裝與啟用',
      copy: '複製',
      copied: '已複製',
      cmdLabel: '啟動指令',
    },
  },
  en: {
    sceneLabels: ['Opening', '5-Step Path', 'Backup Route', 'Limits', 'Live Monitor', 'Storage & Pairing', 'Install'],
    scrollHint: 'Scroll down',
    pathNodes: {
      player: 'Player',
      gateway: config.gateway.name.en,
      server: 'FYMS / Emby',
      storage: 'Storage',
      directBadge: 'Video streams straight from storage to the player',
      redirect302: '302 Direct Link',
      apiLookup: 'API path lookup',
    },
    failover: {
      statusNormal: 'Primary is online and serves this direct link',
      statusFailover: 'Primary could not return a direct link, so this playback uses the backup',
      statusSwitching: 'Primary lookup failed, routing through the standby prism',
      btnCutPrimary: 'Disable primary to watch it reroute',
      btnRestorePrimary: 'Restore primary storage',
    },
    limits: {
      heading: 'Limits and Protection',
      modeObserve: 'Observe mode',
      modeEnforce: 'Enforce limits',
      observeHint: 'Log real speeds and mark overages without throttling playback',
      enforceHint: '5 MB/s for normal users and 10 MB/s on the allowlist, slowed down without cutting playback',
      tierNormal: 'Normal 5 MB/s',
      tierWhitelist: 'Allowlist 10 MB/s',
      overPrefix: 'Over by',
      withinLabel: 'Within cap',
      capUnit: 'MB/s',
      streams: [
        { name: 'Living Room TV', client: 'Salt Lake Tuning Day', tier: 'whitelist', rawMbps: 16.4, capMbps: 10.0 },
        { name: 'Tablet App', client: 'Lamps of the Gyre', tier: 'normal', rawMbps: 12.8, capMbps: 5.0 },
        { name: 'Mobile Client', client: 'Tidehouse Night Logs', tier: 'normal', rawMbps: 8.4, capMbps: 5.0 },
        { name: 'Desktop Player', client: 'Salt Lake Tuning Day', tier: 'whitelist', rawMbps: 6.2, capMbps: 10.0 },
      ],
    },
    observe: {
      liveBadge: 'Refreshes every 5s',
      refreshBtn: 'Refresh',
      justRefreshed: 'Updated',
      latencyTitle: '302 step timing',
      latencyParts: ['Path lookup', 'Route match', 'Direct link'],
      successRateLabel: '302 Success',
      sessions: [
        { title: 'Salt Lake Tuning Day', yearOrEp: '2025', quality: '4K HDR', client: 'Living Room', backend: 'S3 object storage', routeKind: 'Direct', latencyMs: 18, via: 'direct' },
        { title: 'Tidehouse Night Logs', yearOrEp: 'S01E04', quality: '1080p', client: 'Mobile App', backend: '123 Cloud Drive', routeKind: 'Backup', latencyMs: 42, via: 'backup' },
        { title: 'Lamps of the Gyre', yearOrEp: '2022', quality: '4K', client: 'Desktop Player', backend: 'Alibaba Cloud CDN', routeKind: 'Direct', latencyMs: 14, via: 'direct' },
      ],
    },
    ecosystem: {
      tabIslands: 'Common storage',
      tabStorage: 'All 9 types',
      tabPair: 'With FYMS and Emby',
      islandHint: 'Click an illuminated island at the end of a beam to inspect its storage route',
      islandMore: 'Read setup guide',
      islands: [
        { id: 'obs', landmark: 'Observatory', storageIdx: 0, rayIndex: 0 },
        { id: 'gh', landmark: 'Conservatory', storageIdx: 1, rayIndex: 1 },
        { id: 'bell', landmark: 'Bell Tower', storageIdx: 3, rayIndex: 2 },
        { id: 'boat', landmark: 'Boathouse', storageIdx: 7, rayIndex: 3 },
      ],
    },
    install: {
      heading: 'Install and Activate',
      copy: 'Copy',
      copied: 'Copied',
      cmdLabel: 'Start command',
    },
  },
}

export const getGatewayUi = (locale: Locale): GatewayUiCopy => UI_COPY[locale] ?? UI_COPY['zh-CN']

/** 清理大标题标点：按逗号/顿号断成无标点视觉短行 */
export function cleanHeadingLines(text: string): string[] {
  const parts = text
    .split(/[，、,]+/)
    .map(s => s.replace(/[。！？.!?]+$/g, '').trim())
    .filter(Boolean)
  return parts.length ? parts : [text.replace(/[，。！？、,.!?]/g, '').trim()]
}

/** 清理单行大标题结尾标点（用于 h1） */
export function stripTitlePunct(text: string): string {
  return text.replace(/[，。！？、,.!?]+$/g, '').trim()
}
