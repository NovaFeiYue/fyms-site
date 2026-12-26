// 固定舞台里的各幕共享视口，单靠 loading="lazy" 无法按幕预取。
type Connection = { saveData?: boolean; effectiveType?: string }

function canPrefetch() {
  const connection = (navigator as Navigator & { connection?: Connection }).connection
  return !connection?.saveData && !['slow-2g', '2g', '3g'].includes(connection?.effectiveType ?? '')
}

function idle() {
  return new Promise<void>(resolve => {
    if ('requestIdleCallback' in window) window.requestIdleCallback(() => resolve())
    else setTimeout(resolve, 100)
  })
}

async function waitForHero() {
  const first = Array.from(document.querySelectorAll<HTMLImageElement>('[data-hero-slot="0"] img'))
  if (document.readyState !== 'complete') {
    await new Promise<void>(resolve => window.addEventListener('load', () => resolve(), { once: true }))
  }
  await Promise.all(first.map(img => img.decode()))
  await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))

  // 合成繁忙时，解码和动画帧都可能早于实际绘制。支持 LCP 的浏览器再等首屏图层上屏。
  if (window.PerformanceObserver?.supportedEntryTypes?.includes('largest-contentful-paint')) {
    await new Promise<void>(resolve => {
      const finish = () => {
        observer.disconnect()
        clearTimeout(timer)
        resolve()
      }
      const observer = new PerformanceObserver(list => {
        for (const entry of list.getEntries()) {
          const { element } = entry as PerformanceEntry & { element?: Element }
          if (first.some(img => img === element)) return finish()
        }
      })
      // 用户已经滚动或直接打开了其他幕时，首屏图可能不会产生 LCP 记录。
      const timer = setTimeout(finish, 1000)
      observer.observe({ type: 'largest-contentful-paint', buffered: true })
    })
  }
  return first
}

export async function warmScenes() {
  if (!canPrefetch()) return
  const first = await waitForHero().catch(() => null)
  if (!first) return

  // 从中央海报开始，同一张图在海报墙、片单和换设备演示里只取一次。
  const queue = new Set<string>()
  const add = (selector: string) => {
    for (const img of document.querySelectorAll<HTMLImageElement>(selector)) {
      const source = img.dataset.src ?? img.src
      if (source && !source.startsWith('data:')) queue.add(new URL(source, location.href).href)
    }
  }
  add('[data-wall-center-img]')
  add('[data-scene-idx]:not([data-scene-idx="0"]) img')
  add('[data-hero-slot] img[data-src]')
  for (const img of first) queue.delete(img.src)

  const urls = queue.values()
  async function loadNext() {
    while (canPrefetch()) {
      await idle()
      if (!canPrefetch()) return
      const { value, done } = urls.next()
      if (done) return
      // 独立图片只预热缓存，不提前显示隐藏幕，也不改变轮播选择。
      const img = new Image()
      img.fetchPriority = 'low'
      img.decoding = 'async'
      img.src = value
      await img.decode().catch(() => {})
    }
  }
  await Promise.all([loadNext(), loadNext()])
}
