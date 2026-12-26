import catalog from './catalog.json'
import lyrics from './lyrics.json'

// 功能页演示用的影片和专辑，都是虚构的。三种语言的片名、歌名、简介和歌词在 catalog.json 和 lyrics.json，图片在 src/assets/art
const files = import.meta.glob<{ default: { src: string } }>('../assets/art/*.webp', { eager: true })
const art = (name: string) => files[`../assets/art/${name}.webp`]?.default.src

/** 类型名和 FYMS 里的一致，来自 TMDB */
const GENRES = {
  scifi: { 'zh-CN': '科幻', 'zh-TW': '科幻', en: 'Science Fiction' },
  mystery: { 'zh-CN': '悬疑', 'zh-TW': '懸疑', en: 'Mystery' },
}

const { sundial: film, tidehouse: series } = catalog.films
const seconds = film.minutes * 60

export const sundial = { ...film, genres: [GENRES.scifi, GENRES.mystery], poster: art('sundial-poster'), backdrop: art('sundial-hero') }
/** 《盐湖校音日》的三个版本，大小按码率和片长算 */
export const sundialVersions = [
  { name: '4K HDR REMUX', mbps: 32.1, codec: 'HEVC', size: '3840×2160', bits: 10, audio: 'TRUEHD', channels: 8 },
  { name: '1080p WEB-DL', mbps: 8.6, codec: 'H264', size: '1920×1080', bits: 8, audio: 'EAC3', channels: 6 },
  { name: '1080p HEVC', mbps: 3.2, codec: 'HEVC', size: '1920×1080', bits: 10, audio: 'AAC', channels: 2 },
].map(one => ({ ...one, sizeGB: (one.mbps * 1e6 * seconds) / 8 / 1024 ** 3 }))
export const chapters = catalog.chapters.map((one, i) => ({
  ...one,
  end: catalog.chapters[i + 1]?.start ?? seconds,
  still: art(`sundial-ch0${i + 1}`),
}))
export const tidehouse = { ...series, episode: catalog.episodes[1], still: art('tidehouse-ep02') }

type AlbumId = keyof typeof catalog.albums
interface Sound { codec: 'flac' | 'ape' | 'dsd' | 'wav'; bits?: number; khz?: number; cue?: boolean; seconds: number[] }
const sounds: Record<AlbumId, Sound> = {
  soda: { codec: 'flac', bits: 24, khz: 96, seconds: [218, 245, 231, 262, 224] },
  wheat: { codec: 'ape', bits: 16, khz: 44.1, cue: true, seconds: [252, 224, 271, 238, 203] },
  syncopation: { codec: 'flac', bits: 24, khz: 48, seconds: [234, 310, 258, 229, 286] },
  trench: { codec: 'dsd', seconds: [266, 302, 227, 295, 251] },
  fir: { codec: 'wav', bits: 16, khz: 44.1, cue: true, seconds: [318, 280, 216, 362] },
  lotus: { codec: 'flac', bits: 16, khz: 44.1, seconds: [255, 232, 209, 288] },
}
/** 和 FYMS 一样写音质：高于 16 位或 48 kHz 才写参数 */
const quality = ({ codec, bits = 0, khz = 0 }: Sound) =>
  codec === 'dsd' ? 'DSD' : bits > 16 || khz > 48 ? `${codec.toUpperCase()} ${bits}/${khz}` : codec.toUpperCase()

export const albums = (Object.keys(sounds) as AlbumId[]).map(id => {
  const { seconds, ...sound } = sounds[id]
  const { tracks, ...text } = catalog.albums[id]
  return {
    id, ...text, ...sound,
    cover: art(`${id}-cover`),
    quality: quality(sounds[id]),
    hires: sound.codec === 'dsd' || (sound.bits ?? 0) > 16 || (sound.khz ?? 0) > 48,
    tracks: tracks.map((title, i) => ({ title, seconds: seconds[i] })),
  }
})
/** 功能总览卡片上的一句歌词 */
export const lyric = { text: lyrics.lines[1].text, quality: albums[0].quality }

/** 智能歌单演示：每张专辑取一两首 */
export const ruleTracks = ([[0, 0], [2, 1], [3, 0], [1, 0], [5, 3], [4, 0]] as const).map(([a, t]) => ({ album: albums[a], ...albums[a].tracks[t] }))
