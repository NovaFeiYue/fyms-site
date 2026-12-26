import sharp from 'sharp'

// 构建时生成小图随 HTML 一起送达。即使还在加载首屏、禁用预取或直接跳到末幕，也有画面。
const cache = new Map<string, Promise<string>>()
function preview(name: string, width: number) {
  let url = cache.get(name)
  if (!url) {
    url = sharp(`src/assets/art/${name}.webp`).resize(width).webp({ quality: 42 }).toBuffer()
      .then(data => `url(data:image/webp;base64,${data.toString('base64')})`)
    cache.set(name, url)
  }
  return url
}

export async function previewStyles(films: { id: string }[], albums: string[]) {
  const styles = []
  for (const { id } of films) {
    const poster = await preview(`${id}-poster`, 44)
    styles.push(`[data-film-id="${id}"],[data-smart-card="${id}"]{--poster-preview:${poster}}`)
  }
  for (const [index, id] of albums.entries()) {
    const cover = await preview(`${id}-cover`, 64)
    styles.push(`[data-album="${index}"],[data-album-pick="${index}"]{--cover-preview:${cover}}`)
  }
  styles.push(`.player-stage{background-image:${await preview('sundial-ch01', 96)}}`)
  styles.push(`.handoff-film-bg,.handoff-fullscreen-video,.phone-video-slot{background-image:${await preview('sundial-hero', 96)}}`)
  styles.push(`.theater-bg-dark{background-image:${await preview('layers/theater-bg-half', 96)}}`)
  return styles.join('')
}
