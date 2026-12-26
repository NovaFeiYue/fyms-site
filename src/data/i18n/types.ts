export type Locale = 'zh-CN' | 'zh-TW' | 'en'

export interface LocalizedText {
  'zh-CN': string
  'zh-TW'?: string
  en?: string
}

export interface FilmItem {
  id: string
  title: LocalizedText
  originalTitle: string
  year: number
  durationMin: number
  region: LocalizedText
  genres: string[]
  synopsis: LocalizedText
  /** 主色调（驱动放映厅氛围光与高亮） */
  accent: string
  /** 深暗室漫射基底色 */
  bgDeep: string
  /** 次级色彩（用于无图占位时的电影光影层次） */
  toneSecondary: string
  /** 模拟原始文件名（用于文件夹变海报墙演示） */
  rawFile: string
  rawNote?: string
  hasNfo?: boolean
  multiVersion?: boolean
  splitParts?: boolean
  /** 原创图片路径（图到达后由 sync-art 自动填入） */
  poster?: string
  backdrop?: string
  stills?: string[]
}

export interface AlbumItem {
  id: string
  title: string
  artist: string
  year: number
  accent: string
  bgDeep: string
  toneSecondary: string
  cover?: string
}

export interface LyricWord {
  text: string
  start: number
  end: number
}

export interface LyricLine {
  start: number
  end: number
  words: LyricWord[]
  translation: string
}

export interface HomeCopy {
  meta: {
    title: string
    description: string
  }
  hero: {
    titleLines: [string, string]
    lead: string
    ctaPrimary: string
    ctaSecondary: string
    stageNav: string[]
    searchPlaceholder: string
    userName: string
    playLabel: string
    detailLabel: string
    favLabel: string
    favActiveLabel: string
    switchHint: string
    nowScreeningLabel: string
  }
  library: {
    titleLines: [string, string]
    lead: string
    steps: { title: string; body: string }[]
    tabFolder: string
    tabWall: string
    folderPath: string
    readOnlyBadge: string
    wallTitle: string
    wallCountSuffix: string
    sortTitle: string
    sortYear: string
    badgeNfo: string
    badgeMulti: string
    badgeSplit: string
  }
  playback: {
    titleLines: [string, string]
    lead: string
    videoHeading: string
    videoLead: string
    skipIntro: string
    introSkipped: string
    subtitleModes: [string, string, string]
    danmakuLabel: string
    speedLabel: string
    chapters: { label: string; start: number; end: number }[]
    subtitles: { start: number; end: number; en: string; zh: string }[]
    danmakuLines: string[]
    musicHeading: string
    musicLead: string
    tabLyrics: string
    tabQueue: string
    tabTranslate: string
    qualityTag: string
    sleepTag: string
    speedTag: string
  }
  smart: {
    titleLines: [string, string]
    lead: string
    adminBrand: string
    breadcrumb: string
    listName: string
    ruleHint: string
    matchAll: string
    genreLabel: string
    yearLabel: string
    excludeLabel: string
    sortLabel: string
    sortNew: string
    sortOld: string
    countSuffix: string
    genres: { id: string; label: string }[]
    years: { id: string; label: string }[]
    excludeHorror: string
  }
  statsPlugins: {
    statsTitle: string
    statsSub: string
    modeMonth: string
    modeYear: string
    monthPeriod: string
    yearPeriod: string
    hourUnit: string
    minUnit: string
    monthSummary: string
    yearSummary: string
    topSongLabel: string
    metricSongs: string
    metricArtists: string
    metricDays: string
    chartHeading: string
    pluginsTitle: string
    pluginsSub: string
    categories: { id: string; label: string }[]
    plugins: {
      id: string
      name: string
      version: string
      category: string
      catLabel: string
      desc: string
      color: string
      enabled: boolean
    }[]
  }
  continuity: {
    titleLines: [string, string]
    lead: string
    apps: { label: string; value: string }[]
    moreClients: string
    deskLabel: string
    phoneLabel: string
    handoffToPhone: string
    handoffToDesk: string
    syncedStatus: string
    modeVideo: string
    modeMusic: string
    resumeAt: string
  }
  setup: {
    titleLines: [string]
    lead1: string
    lead2: string
    cta: string
    copyLabel: string
    copiedLabel: string
    steps: { title: string; bodyHtml?: string; hasCommand?: 1 | 3 }[]
  }
  cast: {
    title: string
    groups: [string, string, [string, string][]][]
  }
}
