/**
 * FYMS 首页第三版（v3b）非语言视觉配置与素材加载
 * - 全部片名、简介、章节、专辑、歌手与《汽水等夜车》三语逐字歌词从 catalog.json / lyrics.json 读取
 * - 2560×1440 分层图与收尾四层 theater-* 从 src/assets/art/layers/ 自动加载
 */

import catalog from './catalog.json'
import lyricsJson from './lyrics.json'
import type { Locale } from '../i18n'

export interface LayerRectSpec {
  rect: [number, number, number, number]
}

export interface MovieLayerSpec {
  id: string
  bg: LayerRectSpec
  subject: LayerRectSpec
  fg: LayerRectSpec
  mobile: {
    centerX: number
    shiftSubjectX?: number
    shiftFgX?: number
    subjectScale?: number
    origin?: [number, number]
  }
  motionLimit: {
    subX: number
    subY: number
    fgX: number
    fgY: number
    ambientMode: 'water' | 'jellyfish' | 'curtain' | 'forest' | 'rain'
  }
}

export const movieLayerSpecs: Record<string, MovieLayerSpec> = {
  sundial: {
    id: 'sundial',
    bg: { rect: [-0.0625, -0.0625, 1.125, 1.125] },
    subject: { rect: [0.68984375, 0.14444444, 0.290625, 0.96041667] },
    fg: { rect: [-0.05859375, 0.80972222, 0.7109375, 0.23819444] },
    mobile: { centerX: 0.771, shiftSubjectX: -0.029 },
    motionLimit: { subX: 16, subY: 8, fgX: 28, fgY: 10, ambientMode: 'water' },
  },
  gyre: {
    id: 'gyre',
    bg: { rect: [-0.0625, -0.0625, 1.125, 1.125] },
    subject: { rect: [0.32890625, 0.06666667, 0.6375, 0.85] },
    fg: { rect: [0.50195312, 0.32777778, 0.1234375, 0.32916667] },
    mobile: { centerX: 0.78, shiftFgX: 0.075 },
    motionLimit: { subX: 20, subY: 14, fgX: 30, fgY: 18, ambientMode: 'jellyfish' },
  },
  velvet: {
    id: 'velvet',
    bg: { rect: [-0.0625, -0.0625, 1.125, 1.125] },
    subject: { rect: [0.6015625, -0.07777778, 0.42578125, 1.13541667] },
    fg: { rect: [0.890625, -0.11111111, 0.2046875, 1.30625] },
    mobile: { centerX: 0.787, shiftFgX: -0.025 },
    motionLimit: { subX: 14, subY: 12, fgX: 16, fgY: 10, ambientMode: 'curtain' },
  },
  quince: {
    id: 'quince',
    bg: { rect: [-0.0625, -0.0625, 1.125, 1.125] },
    subject: { rect: [0.56835938, 0.04513889, 0.384375, 0.75694444] },
    fg: { rect: [-0.06484375, 0.61597222, 0.55859375, 0.49652778] },
    mobile: { centerX: 0.752, subjectScale: 0.88, origin: [0.5, 0.88] },
    motionLimit: { subX: 14, subY: 4, fgX: 26, fgY: 10, ambientMode: 'forest' },
  },
  bamboo: {
    id: 'bamboo',
    bg: { rect: [-0.0625, -0.0625, 1.125, 1.125] },
    subject: { rect: [0.62382812, 0.17708333, 0.3078125, 0.79791667] },
    fg: { rect: [-0.0484375, -0.06388889, 0.31835938, 0.41805556] },
    mobile: { centerX: 0.773, shiftFgX: 0.44 },
    motionLimit: { subX: 15, subY: 5, fgX: 28, fgY: 12, ambientMode: 'rain' },
  },
}

const artFiles = import.meta.glob<{ default: { src: string } }>('../assets/art/*.{webp,png,jpg,jpeg}', { eager: true })
const layerFiles = import.meta.glob<{ default: { src: string } }>('../assets/art/layers/*.{webp,png,jpg,jpeg}', { eager: true })

export function artAsset(name: string): string {
  for (const ext of ['webp', 'png', 'jpg', 'jpeg']) {
    const hit = artFiles[`../assets/art/${name}.${ext}`]?.default.src
    if (hit) return hit
  }
  return ''
}

export function layerAsset(name: string): string {
  for (const ext of ['webp', 'png', 'jpg', 'jpeg']) {
    const hit = layerFiles[`../assets/art/layers/${name}.${ext}`]?.default.src
    if (hit) return hit
  }
  return ''
}

export type FilmId = keyof typeof catalog.films
export type CanonicalTag = 'scifi' | 'animation' | 'mystery' | 'drama' | 'documentary' | 'horror'

interface FilmVisualMeta {
  accent: string
  bgDeep: string
  toneSecondary: string
  rawFile: string
  rawNote?: string
  hasNfo?: boolean
  multiVersion?: boolean
  splitParts?: boolean
  posterFocus: [number, number]
  filterTags: CanonicalTag[]
  genres: Record<Locale, string[]>
}

const filmVisualMeta: Record<FilmId, FilmVisualMeta> = {
  sundial: {
    accent: '#FF922E', bgDeep: '#072A33', toneSecondary: '#073E48',
    rawFile: 'Salt.Lake.Tuning.Day.2025.2160p.REMUX.mkv', rawNote: 'movie.nfo',
    hasNfo: true, multiVersion: true, posterFocus: [0.5, 0.42],
    filterTags: ['scifi', 'mystery'],
    genres: { 'zh-CN': ['科幻', '悬疑'], 'zh-TW': ['科幻', '懸疑'], en: ['Sci-Fi', 'Mystery'] },
  },
  gyre: {
    accent: '#38A2FF', bgDeep: '#021838', toneSecondary: '#044C96',
    rawFile: 'Lamps.of.the.Gyre.2022.4K.mkv', posterFocus: [0.57, 0.25],
    filterTags: ['documentary'],
    genres: { 'zh-CN': ['纪录片'], 'zh-TW': ['紀錄片'], en: ['Documentary'] },
  },
  velvet: {
    accent: '#F44842', bgDeep: '#230911', toneSecondary: '#6A0A1E',
    rawFile: 'Lost.Property.in.Velvet.2024.1080p.WEB-DL.mkv',
    hasNfo: true, posterFocus: [0.64, 0.22],
    filterTags: ['mystery'],
    genres: { 'zh-CN': ['悬疑'], 'zh-TW': ['懸疑'], en: ['Mystery'] },
  },
  quince: {
    accent: '#FFC32C', bgDeep: '#122923', toneSecondary: '#216358',
    rawFile: 'Burr.and.the.Quince.2026.cd1.mkv', rawNote: '+ cd2.mkv',
    splitParts: true, posterFocus: [0.62, 0.44],
    filterTags: ['animation'],
    genres: { 'zh-CN': ['动画', '家庭'], 'zh-TW': ['動畫', '家庭'], en: ['Animation', 'Family'] },
  },
  bamboo: {
    accent: '#82B954', bgDeep: '#0D2A1A', toneSecondary: '#145630',
    rawFile: 'A.Sword.Sent.by.Rain.2025.mkv',
    multiVersion: true, posterFocus: [0.61, 0.32],
    filterTags: ['drama'],
    genres: { 'zh-CN': ['武侠', '剧情'], 'zh-TW': ['武俠', '劇情'], en: ['Wuxia', 'Drama'] },
  },
  aphelion: {
    accent: '#9D7BFF', bgDeep: '#18144A', toneSecondary: '#4B2A9A',
    rawFile: 'Mail.at.Aphelion.2026.2160p.mkv',
    hasNfo: true, posterFocus: [0.44, 0.4],
    filterTags: ['scifi'],
    genres: { 'zh-CN': ['科幻', '冒险'], 'zh-TW': ['科幻', '冒險'], en: ['Sci-Fi', 'Adventure'] },
  },
  reed: {
    accent: '#E2593B', bgDeep: '#162436', toneSecondary: '#364962',
    rawFile: 'The.Crane.Borrows.a.Song.2023.4K.HDR.mkv',
    multiVersion: true, posterFocus: [0.55, 0.28],
    filterTags: ['animation'],
    genres: { 'zh-CN': ['动画', '水墨'], 'zh-TW': ['動畫', '水墨'], en: ['Animation', 'Ink'] },
  },
  switchback: {
    accent: '#FDC34B', bgDeep: '#0A2C34', toneSecondary: '#076E7B',
    rawFile: 'Past.Tangerine.Point.2021.1080p.mkv', posterFocus: [0.69, 0.49],
    filterTags: ['drama'],
    genres: { 'zh-CN': ['公路', '剧情'], 'zh-TW': ['公路', '劇情'], en: ['Road Movie', 'Drama'] },
  },
  steam: {
    accent: '#E08C45', bgDeep: '#2C140C', toneSecondary: '#5A2918',
    rawFile: 'First.Steam.of.Day.2020.mkv', posterFocus: [0.51, 0.41],
    filterTags: ['drama'],
    genres: { 'zh-CN': ['美食', '剧情'], 'zh-TW': ['美食', '劇情'], en: ['Food', 'Drama'] },
  },
  lamplight: {
    accent: '#F97A79', bgDeep: '#15234A', toneSecondary: '#253D80',
    rawFile: 'The.Acorn.Lamplighter.2023.mkv', posterFocus: [0.43, 0.52],
    filterTags: ['animation'],
    genres: { 'zh-CN': ['动画', '童话'], 'zh-TW': ['動畫', '童話'], en: ['Animation', 'Fairy Tale'] },
  },
  sprout: {
    accent: '#429F99', bgDeep: '#0D2928', toneSecondary: '#215B58',
    rawFile: 'A.Sprout.in.the.Casing.2022.mkv', posterFocus: [0.51, 0.31],
    filterTags: ['scifi', 'animation'],
    genres: { 'zh-CN': ['科幻', '动画'], 'zh-TW': ['科幻', '動畫'], en: ['Sci-Fi', 'Animation'] },
  },
  arcade: {
    accent: '#E78934', bgDeep: '#114244', toneSecondary: '#5A2A24',
    rawFile: 'When.the.Arcade.Catches.Rain.2019.1080p.mkv', posterFocus: [0.39, 0.46],
    filterTags: ['drama'],
    genres: { 'zh-CN': ['爱情', '剧情'], 'zh-TW': ['愛情', '劇情'], en: ['Romance', 'Drama'] },
  },
  snowline: {
    accent: '#FFB8A0', bgDeep: '#062A53', toneSecondary: '#1265B9',
    rawFile: 'Snow.North.of.the.Tent.2024.4K.mkv',
    hasNfo: true, posterFocus: [0.52, 0.34],
    filterTags: ['documentary'],
    genres: { 'zh-CN': ['登山', '纪录片'], 'zh-TW': ['登山', '紀錄片'], en: ['Mountaineering', 'Documentary'] },
  },
  mesa: {
    accent: '#D94B0F', bgDeep: '#341423', toneSecondary: '#7A2A12',
    rawFile: 'Bells.of.Red.Mesa.2018.BluRay.mkv', posterFocus: [0.44, 0.28],
    filterTags: ['drama'],
    genres: { 'zh-CN': ['西部', '剧情'], 'zh-TW': ['西部', '劇情'], en: ['Western', 'Drama'] },
  },
  brass: {
    accent: '#FF388E', bgDeep: '#0B1D4D', toneSecondary: '#065ADB',
    rawFile: 'The.Rooftop.Audition.2025.2160p.mkv',
    multiVersion: true, posterFocus: [0.46, 0.24],
    filterTags: ['drama'],
    genres: { 'zh-CN': ['音乐', '剧情'], 'zh-TW': ['音樂', '劇情'], en: ['Musical', 'Drama'] },
  },
  strata: {
    accent: '#E7B452', bgDeep: '#032038', toneSecondary: '#077A78',
    rawFile: 'Citadel.of.the.Floating.Shell.2026.4K.HDR.mkv',
    hasNfo: true, posterFocus: [0.59, 0.35],
    filterTags: ['animation'],
    genres: { 'zh-CN': ['动画', '奇幻'], 'zh-TW': ['動畫', '奇幻'], en: ['Animation', 'Fantasy'] },
  },
  tidehouse: {
    accent: '#E4829C', bgDeep: '#141E40', toneSecondary: '#253773',
    rawFile: 'Tidehouse.Night.Logs.S01E01.mkv', posterFocus: [0.55, 0.33],
    filterTags: ['mystery', 'horror'],
    genres: { 'zh-CN': ['悬疑', '惊悚'], 'zh-TW': ['懸疑', '驚悚'], en: ['Mystery', 'Thriller'] },
  },
}

// 电影智能片单与海报墙严格包含全部 16 部电影（不含剧集《潮灯值夜簿》）
const filmOrder: FilmId[] = [
  'sundial', 'gyre', 'velvet', 'quince', 'bamboo',
  'aphelion', 'reed', 'switchback', 'steam', 'lamplight', 'sprout',
  'arcade', 'snowline', 'mesa', 'brass', 'strata',
]

export interface HomeFilm {
  id: FilmId
  title: string
  year: number
  durationMin: number
  kind: string
  genres: string[]
  filterTags: CanonicalTag[]
  accent: string
  bgDeep: string
  toneSecondary: string
  rawFile: string
  rawNote?: string
  hasNfo?: boolean
  multiVersion?: boolean
  splitParts?: boolean
  poster: string
  backdrop: string
  posterFocus: [number, number]
}

export function getHomeFilms(locale: Locale): HomeFilm[] {
  return filmOrder.map(id => {
    const entry = catalog.films[id]
    const meta = filmVisualMeta[id]
    return {
      id,
      title: entry.title[locale],
      year: entry.year,
      durationMin: entry.minutes,
      kind: entry.kind[locale],
      genres: meta.genres[locale],
      filterTags: meta.filterTags,
      accent: meta.accent,
      bgDeep: meta.bgDeep,
      toneSecondary: meta.toneSecondary,
      rawFile: meta.rawFile,
      rawNote: meta.rawNote,
      hasNfo: meta.hasNfo,
      multiVersion: meta.multiVersion,
      splitParts: meta.splitParts,
      poster: artAsset(`${id}-poster`),
      backdrop: artAsset(`${id}-hero`),
      posterFocus: meta.posterFocus,
    }
  })
}

// 铺满屏幕外的对称 5 列（3 + 3 + 4 + 3 + 3 = 16 部电影），全部严格唯一不重复；第 3 列第 2 张为首屏放映影片
export const wallColumns: FilmId[][] = [
  ['aphelion', 'quince', 'arcade'],
  ['gyre', 'steam', 'snowline'],
  ['velvet', 'sundial', 'bamboo', 'strata'],
  ['reed', 'lamplight', 'brass'],
  ['switchback', 'sprout', 'mesa'],
]

export const playerChapterStills = [
  artAsset('sundial-ch01') || artAsset('sundial-hero'),
  artAsset('sundial-ch02') || artAsset('sundial-hero'),
  artAsset('sundial-ch03') || artAsset('sundial-hero'),
  artAsset('sundial-ch04') || artAsset('sundial-hero'),
  artAsset('sundial-ch05') || artAsset('sundial-hero'),
  artAsset('sundial-ch06') || artAsset('sundial-hero'),
]

export interface HomeLyricWord {
  text: string
  start: number
  end: number
}

export interface HomeLyricLine {
  start: number
  end: number
  words: HomeLyricWord[]
  translation: string
}

export type LyricAlbumId = 'soda' | 'wheat' | 'trench'

export const albumVisualMeta: Record<LyricAlbumId, { accent: string; bgDeep: string; durationLabel: string; totalSeconds: number; clipOffsetSec: number }> = {
  soda: { accent: '#FF427C', bgDeep: '#1C1427', durationLabel: '3:38', totalSeconds: 218, clipOffsetSec: 54 },
  wheat: { accent: '#E8AD46', bgDeep: '#241E11', durationLabel: '4:12', totalSeconds: 252, clipOffsetSec: 68 },
  trench: { accent: '#00D5F9', bgDeep: '#040B24', durationLabel: '4:26', totalSeconds: 266, clipOffsetSec: 76 },
}

/** 从 catalog.json + lyrics.json 生成《汽水等夜车》前 6 行（0 秒起算），三语严格一致且保持自然演唱起伏 */
export function getSodaLyrics(locale: Locale): HomeLyricLine[] {
  const base = lyricsJson.lines[0]?.start ?? 0
  return lyricsJson.lines.slice(0, 6).map(line => ({
    start: +(line.start - base).toFixed(2),
    end: +(line.end - base).toFixed(2),
    words: (line.words[locale] as [string, number, number][]).map(([text, s, e]) => ({
      text,
      start: +(s - base).toFixed(2),
      end: +(e - base).toFixed(2),
    })),
    translation: locale === 'en' ? '' : line.text.en,
  }))
}

export function getHomeAlbumMeta(id: LyricAlbumId, locale: Locale) {
  const entry = catalog.albums[id]
  const vis = albumVisualMeta[id]
  return {
    id,
    title: entry.title[locale],
    artist: entry.artist[locale],
    year: entry.year,
    accent: vis.accent,
    bgDeep: vis.bgDeep,
    cover: artAsset(`${id}-cover`),
    durationLabel: vis.durationLabel,
    totalSeconds: vis.totalSeconds,
    clipOffsetSec: vis.clipOffsetSec,
  }
}

function fmtChapterTime(sec: number): string {
  const h = Math.floor(sec / 3600)
  const m = Math.floor((sec % 3600) / 60)
  const s = sec % 60
  return h > 0
    ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
    : `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export function getCatalogChapters(locale: Locale) {
  const totalSec = catalog.films.sundial.minutes * 60
  return catalog.chapters.map((c, i) => ({
    num: String(i + 1).padStart(2, '0'),
    label: c.title[locale],
    start: c.start,
    end: catalog.chapters[i + 1]?.start ?? totalSec,
    time: fmtChapterTime(c.start),
  }))
}
