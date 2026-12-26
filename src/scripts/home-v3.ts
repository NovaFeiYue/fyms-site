/**
 * FYMS 首页第三版（v3b）交互与一镜到底摄影机引擎
 * - 零外部依赖，所有滚动驱动基于缓存几何尺寸（滚动期零 getBoundingClientRect）
 * - 支持 2560 分层图三层独立视差（严格遵循各片 motion 安全边界）与延迟按需加载其余 4 部
 * - 导航下滚收窄、上滚展开；液态玻璃 Chromium 边缘折弯 + 水感弹性形变
 */

interface HeroFilmData {
  id: string
  title: string
  year: number
  durationMin: number
  genres: string[]
  accent: string
  bgDeep: string
  toneSecondary: string
  poster: string
  motionLimit: {
    subX: number
    subY: number
    fgX: number
    fgY: number
  }
}

interface ChapterData {
  label: string
  start: number
  end: number
}

interface SubtitleData {
  start: number
  end: number
  en: string
  zh: string
}

interface LyricWordData {
  text: string
  start: number
  end: number
}

interface LyricLineData {
  start: number
  end: number
  words: LyricWordData[]
  translation: string
}

interface AlbumTrackData {
  id: string
  title: string
  artist: string
  year: number
  accent: string
  bgDeep: string
  cover: string
  durationLabel: string
  lyrics: LyricLineData[]
}

interface HomeV3Payload {
  locale: string
  minUnit: string
  wordJoiner: string
  coverAltSuffix: string
  heroFilms: HeroFilmData[]
  chapters: ChapterData[]
  subtitles: SubtitleData[]
  subtitleModes: [string, string, string]
  danmakuLines: string[]
  skipIntro: string
  introSkipped: string
  albums: AlbumTrackData[]
  handoff: {
    toPhone: string
    toScreen: string
    playing: string
    ready: string
  }
  copyLabels: {
    copy: string
    copied: string
  }
}

const clamp = (v: number, min = 0, max = 1) => Math.max(min, Math.min(max, v))
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const smoothstep = (e0: number, e1: number, x: number) => {
  const t = clamp((x - e0) / (e1 - e0))
  return t * t * (3 - 2 * t)
}

const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches

function readPayload(): HomeV3Payload | null {
  const el = document.getElementById('fyms-v3-data')
  if (!el?.textContent) return null
  try {
    return JSON.parse(el.textContent) as HomeV3Payload
  } catch {
    return null
  }
}

/**
 * 1. Chromium 真实边缘折射法线图（64×64，外缘 18% 凸镜折弯，中央 64% 中性清晰）
 */
function setupLiquidGlassRefraction() {
  if (REDUCED) return
  const ua = navigator.userAgent
  const isChromium = /Chrome|Chromium|Edg/.test(ua) && !/Firefox|FxiOS/.test(ua) && !/Version\/[\d.]+.*Safari/.test(ua)
  const feImg = document.getElementById('fyms-glass-map-img') as SVGFEImageElement | null
  if (!isChromium || !feImg) return

  try {
    const size = 64
    const canvas = document.createElement('canvas')
    canvas.width = size
    canvas.height = size
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const img = ctx.createImageData(size, size)
    const data = img.data
    const rim = 0.19

    for (let y = 0; y < size; y++) {
      const ny = y / (size - 1)
      const dyEdge = Math.min(ny, 1 - ny)
      for (let x = 0; x < size; x++) {
        const nx = x / (size - 1)
        const dxEdge = Math.min(nx, 1 - nx)

        let gx = 0
        let gy = 0
        if (dxEdge < rim) {
          const s = (1 - dxEdge / rim) ** 1.85
          gx = nx < 0.5 ? s : -s
        }
        if (dyEdge < rim) {
          const s = (1 - dyEdge / rim) ** 1.85
          gy = ny < 0.5 ? s : -s
        }

        const idx = (y * size + x) * 4
        data[idx] = Math.round(128 + gx * 116)
        data[idx + 1] = Math.round(128 + gy * 116)
        data[idx + 2] = 128
        data[idx + 3] = 255
      }
    }

    ctx.putImageData(img, 0, 0)
    feImg.setAttribute('href', canvas.toDataURL('image/png'))
    document.documentElement.classList.add('lg-svg-refract')
  } catch {
    // Safari / Firefox 或异常时优雅回退到纯 CSS 液态玻璃
  }
}

/**
 * 桌面端玻璃单侧高光随指针轻转
 */
function initGlassSpecularHover() {
  if (REDUCED || !window.matchMedia('(hover: hover)').matches) return
  document.querySelectorAll<HTMLElement>('.lg-glass').forEach(pane => {
    pane.addEventListener('pointermove', e => {
      const rect = pane.getBoundingClientRect()
      const rx = (e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5
      const ry = (e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5
      pane.style.setProperty('--lg-angle', `${Math.round(128 + rx * 42 - ry * 26)}deg`)
    }, { passive: true })
  })
}

/**
 * 2. 开场品牌镜头：光束扫过，左对齐 F Y M S 依次点亮并向右舒展为 FeiYue Media Server
 */
function initBrandBeam() {
  const wordmark = document.querySelector<HTMLElement>('[data-brand-wordmark]')
  if (!wordmark || REDUCED) return

  const inits = Array.from(wordmark.querySelectorAll<HTMLElement>('.bm-init'))
  const rests = Array.from(wordmark.querySelectorAll<HTMLElement>('.bm-rest'))
  if (inits.length !== 4 || rests.length !== 4) return

  let playing = false

  const playSequence = () => {
    if (playing) return
    playing = true

    const rects = inits.map(el => el.getBoundingClientRect())
    const letterGap = Math.max(4, rects[0].width * 0.12)
    let cursor = rects[0].left

    const offsets = rects.map(r => {
      const dx = cursor - r.left
      cursor += r.width + letterGap
      return dx
    })

    wordmark.classList.remove('is-beam-sweeping')
    wordmark.classList.add('is-beam-pre')
    inits.forEach((el, i) => {
      el.style.transition = 'none'
      el.style.transform = `translate3d(${offsets[i].toFixed(1)}px, 0, 0)`
      el.style.opacity = '0.28'
    })
    rests.forEach(el => {
      el.style.transition = 'none'
      el.style.opacity = '0'
      el.style.clipPath = 'inset(0 100% 0 0)'
      el.style.transform = 'translate3d(-8px, 0, 0)'
    })

    void wordmark.offsetWidth
    wordmark.classList.add('is-beam-sweeping')

    inits.forEach((el, i) => {
      window.setTimeout(() => {
        el.style.transition = 'opacity 180ms cubic-bezier(0.16, 1, 0.3, 1)'
        el.style.opacity = '1'
      }, 36 + i * 44)
    })

    window.setTimeout(() => {
      wordmark.classList.remove('is-beam-pre')
      inits.forEach((el, i) => {
        el.style.transition = `transform 420ms cubic-bezier(0.16, 1, 0.3, 1) ${i * 18}ms`
        el.style.transform = 'translate3d(0, 0, 0)'
      })
      rests.forEach((el, i) => {
        el.style.transition = `opacity 320ms cubic-bezier(0.16, 1, 0.3, 1) ${80 + i * 32}ms, clip-path 400ms cubic-bezier(0.16, 1, 0.3, 1) ${70 + i * 32}ms, transform 400ms cubic-bezier(0.16, 1, 0.3, 1) ${70 + i * 32}ms`
        el.style.opacity = '1'
        el.style.clipPath = 'inset(0 0% 0 0)'
        el.style.transform = 'translate3d(0, 0, 0)'
      })
      window.setTimeout(() => { playing = false }, 540)
    }, 250)
  }

  requestAnimationFrame(() => playSequence())

  wordmark.addEventListener('click', () => playSequence())
  wordmark.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      playSequence()
    }
  })
}

/**
 * 3. 首屏分层主舞台：首部优先加载背景与主体，其余 4 部延后静默预热；三层按各自安全范围独立视差
 */
function initHeroStage(payload: HomeV3Payload) {
  const root = document.documentElement
  const slots = Array.from(document.querySelectorAll<HTMLElement>('[data-hero-slot]'))
  const dock = document.querySelector<HTMLElement>('[data-hero-dock]')
  const lens = document.querySelector<HTMLElement>('[data-dock-lens]')
  const picks = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-hero-pick]'))
  const nowTitle = document.querySelector<HTMLElement>('[data-now-title]')
  const nowMeta = document.querySelector<HTMLElement>('[data-now-meta]')
  const centerWallImg = document.querySelector<HTMLImageElement>('[data-wall-center-img]')
  const centerWallTitle = document.querySelector<HTMLElement>('[data-wall-center-title]')

  if (!slots.length || !picks.length) return

  let activeIdx = 0
  let lastSwitchAt = performance.now()
  let paused = false
  let heroVisible = true
  let autoRaf = 0
  const DURATION = 7000

  // 按需把延后层级的 data-src 填入真实 src（保障首屏先出 sundial 背景与主体，< 2.5s）
  const hydrateSlot = (idx: number) => {
    const slot = slots[idx]
    if (!slot || slot.dataset.hydrated === '1') return
    slot.dataset.hydrated = '1'
    slot.querySelectorAll<HTMLImageElement>('img[data-src]').forEach(img => {
      if (img.dataset.src) {
        img.src = img.dataset.src
        img.removeAttribute('data-src')
      }
    })
  }

  // 首屏稳定后静默加载 sundial 前景与其他 4 部的分层图
  window.setTimeout(() => {
    hydrateSlot(0)
    window.setTimeout(() => {
      for (let i = 1; i < slots.length; i++) hydrateSlot(i)
    }, 900)
  }, 450)

  const positionLens = (idx: number, animateStretch = true) => {
    const btn = picks[idx]
    if (!btn || !dock || !lens) return
    const dockRect = dock.getBoundingClientRect()
    const btnRect = btn.getBoundingClientRect()
    const x = btnRect.left - dockRect.left - 3
    lens.style.width = `${btnRect.width + 6}px`
    lens.style.height = `${btnRect.height + 6}px`
    lens.style.setProperty('--lens-x', `${x}px`)

    if (animateStretch && !REDUCED) {
      // 液态水滴拉伸回弹
      lens.style.setProperty('--lens-sx', '1.12')
      lens.style.setProperty('--lens-sy', '0.92')
      window.setTimeout(() => {
        lens.style.setProperty('--lens-sx', '1')
        lens.style.setProperty('--lens-sy', '1')
      }, 180)
    }
  }

  const applyFilm = (idx: number, animateLens = true) => {
    const film = payload.heroFilms[idx]
    if (!film) return
    hydrateSlot(idx)
    activeIdx = idx
    lastSwitchAt = performance.now()

    slots.forEach((slot, i) => slot.classList.toggle('is-active', i === idx))
    picks.forEach((btn, i) => {
      const on = i === idx
      btn.classList.toggle('is-active', on)
      btn.setAttribute('aria-selected', on ? 'true' : 'false')
    })

    root.style.setProperty('--v3-accent', film.accent)
    root.style.setProperty('--v3-deep', film.bgDeep)
    root.style.setProperty('--v3-sec', film.toneSecondary)

    if (nowTitle) nowTitle.textContent = film.title
    if (nowMeta) {
      nowMeta.innerHTML = `${film.year}<span class="meta-sep">·</span>${film.durationMin} ${payload.minUnit}<span class="meta-sep">·</span>${film.genres.join(' / ')}`
    }
    if (centerWallImg && film.poster) centerWallImg.src = film.poster
    if (centerWallTitle) centerWallTitle.textContent = film.title

    positionLens(idx, animateLens)
  }

  picks.forEach((btn, idx) => {
    btn.addEventListener('click', () => applyFilm(idx, true))
    btn.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') {
        e.preventDefault()
        const next = (idx + 1) % picks.length
        applyFilm(next, true)
        picks[next].focus()
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        const prev = (idx - 1 + picks.length) % picks.length
        applyFilm(prev, true)
        picks[prev].focus()
      }
    })
  })

  if (dock) {
    dock.addEventListener('pointerenter', () => { paused = true })
    dock.addEventListener('pointerleave', () => { paused = false; lastSwitchAt = performance.now() })
  }

  window.addEventListener('resize', () => positionLens(activeIdx, false), { passive: true })
  requestAnimationFrame(() => positionLens(0, false))

  // 桌面端真实三层分层鼠标视差（按每部影片 motionLimit 严格限幅，保护水线与地面接触阴影）
  if (!REDUCED && window.matchMedia('(hover: hover)').matches) {
    let tx = 0
    let ty = 0
    let cx = 0
    let cy = 0
    let pRaf = 0

    const stepParallax = () => {
      pRaf = 0
      cx += (tx - cx) * 0.1
      cy += (ty - cy) * 0.1
      const slot = slots[activeIdx]
      const lim = payload.heroFilms[activeIdx]?.motionLimit
      if (slot && lim) {
        slot.style.setProperty('--bg-x', `${(-cx * 10).toFixed(2)}px`)
        slot.style.setProperty('--bg-y', `${(-cy * 6).toFixed(2)}px`)
        slot.style.setProperty('--sub-x', `${(-cx * lim.subX).toFixed(2)}px`)
        slot.style.setProperty('--sub-y', `${(-cy * lim.subY).toFixed(2)}px`)
        slot.style.setProperty('--fg-x', `${(-cx * lim.fgX).toFixed(2)}px`)
        slot.style.setProperty('--fg-y', `${(-cy * lim.fgY).toFixed(2)}px`)
      }
      if (Math.abs(tx - cx) > 0.002 || Math.abs(ty - cy) > 0.002) {
        pRaf = requestAnimationFrame(stepParallax)
      }
    }

    window.addEventListener('pointermove', e => {
      if (window.scrollY > window.innerHeight * 0.45) return
      tx = (e.clientX / window.innerWidth - 0.5) * 2
      ty = (e.clientY / window.innerHeight - 0.5) * 2
      if (!pRaf) pRaf = requestAnimationFrame(stepParallax)
    }, { passive: true })
  }

  if (!REDUCED) {
    const tickAuto = (now: number) => {
      autoRaf = 0
      if (!heroVisible || window.scrollY >= window.innerHeight * 0.45) return
      if (!paused && document.visibilityState === 'visible') {
        const elapsed = now - lastSwitchAt
        if (lens) lens.style.setProperty('--hero-timer', clamp(elapsed / DURATION).toFixed(3))
        if (elapsed >= DURATION) {
          applyFilm((activeIdx + 1) % picks.length, true)
        }
      } else {
        lastSwitchAt = now
      }
      autoRaf = requestAnimationFrame(tickAuto)
    }

    const startAuto = () => {
      if (!autoRaf && window.scrollY < window.innerHeight * 0.45) {
        lastSwitchAt = performance.now()
        autoRaf = requestAnimationFrame(tickAuto)
      }
    }

    window.addEventListener('scroll', () => {
      const nearTop = window.scrollY < window.innerHeight * 0.45
      if (nearTop && !heroVisible) {
        heroVisible = true
        startAuto()
      } else if (!nearTop && heroVisible) {
        heroVisible = false
      }
    }, { passive: true })

    startAuto()
  }
}

/**
 * 4. 一镜到底主摄影机：
 * - 导航下滚收窄、上滚展开
 * - 第一幕 → 拉远落入弧形 2:3 海报墙 → 文件名逐张亮起 → 原墙切入智能片单 → 推近入第四幕播放器
 * - 第六幕：满屏影片直接缩进实体手机屏幕槽
 */
function initCinemaScrollCamera(payload: HomeV3Payload) {
  if (REDUCED) return

  const nav = document.querySelector<HTMLElement>('[data-v3-nav]')
  const actCinema = document.querySelector<HTMLElement>('[data-act-cinema]')
  const heroScreen = document.querySelector<HTMLElement>('[data-hero-screen]')
  const heroUi = document.querySelector<HTMLElement>('[data-hero-ui]')
  const wallStage = document.querySelector<HTMLElement>('[data-wall-stage]')
  const wallCols = Array.from(document.querySelectorAll<HTMLElement>('[data-wall-col]'))
  const wallTiles = Array.from(document.querySelectorAll<HTMLElement>('[data-wall-tile]')).map((tile, i) => ({
    tile,
    idx: i,
    poster: tile.querySelector<HTMLElement>('.wall-tile-poster'),
    ribbon: tile.querySelector<HTMLElement>('.wall-file-ribbon'),
    badges: tile.querySelector<HTMLElement>('.wall-tile-badges'),
  }))
  const libOverlay = document.querySelector<HTMLElement>('[data-library-overlay]')
  const phaseBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-lib-phase]'))
  const smartLayer = document.querySelector<HTMLElement>('[data-smart-wall-layer]')
  const pushinBridge = document.querySelector<HTMLElement>('[data-pushin-bridge]')

  const actPlayer = document.querySelector<HTMLElement>('[data-act-player]')
  const actEnding = document.querySelector<HTMLElement>('[data-act-ending]')

  const actHandoff = document.querySelector<HTMLElement>('[data-act-handoff]')
  const handoffSticky = document.querySelector<HTMLElement>('[data-handoff-sticky]')
  const handoffFs = document.querySelector<HTMLElement>('[data-handoff-fs]')
  const handoffFsHud = document.querySelector<HTMLElement>('[data-handoff-fs-hud]')
  const handoffCopy = document.querySelector<HTMLElement>('[data-handoff-copy]')
  const handoffPhone = document.querySelector<HTMLElement>('[data-handoff-phone]')
  const phoneState = handoffSticky?.querySelector<HTMLElement>('[data-phone-state]') ?? null

  const metrics = {
    vw: window.innerWidth,
    vh: window.innerHeight,
    isMobile: window.innerWidth <= 900,
    cinemaTop: 0,
    cinemaSpan: 1,
    playerTop: 0,
    playerHeight: 1,
    handoffTop: 0,
    handoffSpan: 1,
    endingTop: 0,
    endingHeight: 1,
    // 第六幕满屏缩进手机视频槽的精确目标向量
    hoDx: 0,
    hoDy: 0,
    hoSx: 0.2,
    hoSy: 0.2,
  }

  const measure = () => {
    const sy = window.scrollY
    metrics.vw = window.innerWidth
    metrics.vh = window.innerHeight
    metrics.isMobile = metrics.vw <= 900

    if (actCinema) {
      const r = actCinema.getBoundingClientRect()
      metrics.cinemaTop = r.top + sy
      metrics.cinemaSpan = Math.max(1, actCinema.offsetHeight - metrics.vh)
    }
    if (actPlayer) {
      const r = actPlayer.getBoundingClientRect()
      metrics.playerTop = r.top + sy
      metrics.playerHeight = Math.max(1, actPlayer.offsetHeight)
    }
    if (actHandoff) {
      const r = actHandoff.getBoundingClientRect()
      metrics.handoffTop = r.top + sy
      metrics.handoffSpan = Math.max(1, actHandoff.offsetHeight - metrics.vh)
    }
    if (actEnding) {
      const r = actEnding.getBoundingClientRect()
      metrics.endingTop = r.top + sy
      metrics.endingHeight = Math.max(1, actEnding.offsetHeight)
    }
    if (!metrics.isMobile && handoffPhone && handoffSticky) {
      const savedPhone = handoffPhone.style.transform
      handoffPhone.style.transform = 'none'
      const stickyR = handoffSticky.getBoundingClientRect()
      const slot = handoffPhone.querySelector<HTMLElement>('[data-phone-slot]') ?? handoffPhone
      const slotR = slot.getBoundingClientRect()
      metrics.hoDx = (slotR.left + slotR.width / 2) - (stickyR.left + stickyR.width / 2)
      metrics.hoDy = (slotR.top + slotR.height / 2) - (stickyR.top + stickyR.height / 2)
      metrics.hoSx = slotR.width / Math.max(stickyR.width, 1)
      metrics.hoSy = slotR.height / Math.max(stickyR.height, 1)
      handoffPhone.style.transform = savedPhone
    }
  }

  phaseBtns.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      const targets = [0.27, 0.39, 0.49]
      window.scrollTo({ top: metrics.cinemaTop + metrics.cinemaSpan * targets[idx], behavior: 'smooth' })
    })
  })

  let manualHandoffOverride: 'phone' | 'screen' | null = null
  window.addEventListener('fyms:handoff-override', (ev: Event) => {
    manualHandoffOverride = (ev as CustomEvent<'phone' | 'screen' | null>).detail
    lastHandoffT = -1
    renderScroll()
  })

  let rafPending = false
  let lastY = window.scrollY
  let lastCinemaP = -1
  let lastHandoffT = -1
  let lastPhaseIdx = -1

  // 5 列不同滚动错速系数，营造真实纵深流动感
  const colSpeeds = [-72, 48, -24, 56, -68]

  const renderScroll = () => {
    rafPending = false
    const y = window.scrollY
    const dy = y - lastY
    lastY = y
    const { vh, isMobile } = metrics

    // 导航条下滚收窄、上滚展开
    if (nav) {
      nav.classList.toggle('is-deep', y > 40)
      if (y < 90) {
        nav.classList.remove('is-compact')
      } else if (dy > 6) {
        nav.classList.add('is-compact')
      } else if (dy < -6) {
        nav.classList.remove('is-compact')
      }
    }

    // --- 幕 1 + 2 + 3：统一连续摄影机 ---
    if (actCinema && heroScreen && heroUi && wallStage && libOverlay && smartLayer && pushinBridge) {
      const p = clamp((y - metrics.cinemaTop) / metrics.cinemaSpan)
      if (Math.abs(p - lastCinemaP) > 0.0004) {
        lastCinemaP = p

        // 1) 首屏文案温和退场（0.02 → 0.13）
        const uiOut = smoothstep(0.02, 0.13, p)
        heroUi.style.opacity = (1 - uiOut).toFixed(3)
        heroUi.style.transform = `translate3d(0, ${(-uiOut * 26).toFixed(1)}px, 0)`
        heroUi.style.pointerEvents = uiOut > 0.55 ? 'none' : ''

        // 2) 首屏 2560 分层画面向后拉远，并裁切缩入中央 2:3 竖版主海报槽（0.05 → 0.27）
        const pull = smoothstep(0.05, 0.27, p)
        const heroEndScale = isMobile ? 0.34 : 0.21
        const hScale = lerp(1, heroEndScale, pull)
        const hInsetX = lerp(0, isMobile ? 16 : 31, pull)
        const hRadius = lerp(0, 22, pull)
        const heroFade = 1 - smoothstep(0.24, 0.31, p)

        heroScreen.style.transform = `scale(${hScale.toFixed(4)})`
        heroScreen.style.clipPath = pull > 0.005 ? `inset(0% ${hInsetX.toFixed(1)}% 0% ${hInsetX.toFixed(1)}% round ${hRadius.toFixed(1)}px)` : 'none'
        heroScreen.style.opacity = heroFade.toFixed(3)
        heroScreen.style.visibility = heroFade <= 0.01 ? 'hidden' : 'visible'

        // 3) 弧形 2:3 海报墙从镜头外拉入并保持鲜活（0.10 → 0.88）
        const wallZoomIn = smoothstep(0.10, 0.29, p)
        const pushOut = smoothstep(0.86, 1.0, p)
        const wallScale = pushOut > 0.01 ? lerp(1, 1.68, pushOut) : lerp(1.92, 1, wallZoomIn)
        const wallAlpha = clamp(smoothstep(0.08, 0.22, p) * (1 - smoothstep(0.90, 0.99, p)))
        wallStage.style.opacity = wallAlpha.toFixed(3)
        wallStage.style.transform = `scale(${wallScale.toFixed(4)})`

        if (wallAlpha > 0.01) {
          // 5 列错速流动（带纵深感）
          const colBase = p - 0.42
          for (let c = 0; c < wallCols.length; c++) {
            wallCols[c].style.setProperty('--col-y', `${(colBase * colSpeeds[c]).toFixed(1)}px`)
          }

          // 文件名浮在压暗的海报上，一张一张按顺序亮起来（0.24 → 0.50），绝不全屏变黑
          for (let i = 0; i < wallTiles.length; i++) {
            const { poster, ribbon, badges } = wallTiles[i]
            const tStart = 0.24 + (i / wallTiles.length) * 0.17
            const tEnd = tStart + 0.085
            const lit = smoothstep(tStart, tEnd, p)
            const fileVis = smoothstep(0.18, 0.26, p) * (1 - lit)

            if (poster) {
              const bright = lerp(0.46, 1.0, lit)
              const sat = lerp(0.76, 1.06, lit)
              poster.style.filter = lit >= 0.99 ? 'none' : `brightness(${bright.toFixed(2)}) saturate(${sat.toFixed(2)})`
            }
            if (ribbon) {
              ribbon.style.opacity = fileVis.toFixed(3)
              if (fileVis > 0.01) {
                ribbon.style.transform = `translate3d(0, calc(-50% + ${lerp(0, -26, lit).toFixed(1)}px), 0) scale(${lerp(1, 0.9, lit).toFixed(3)})`
              }
            }
            if (badges) {
              badges.style.opacity = lit.toFixed(3)
            }
          }
        }

        // 4) 第二幕无框标题与迷你玻璃进度条（0.22 → 0.54）
        const libIn = smoothstep(0.22, 0.30, p)
        const libOut = smoothstep(0.50, 0.56, p)
        const libAlpha = clamp(libIn * (1 - libOut))
        libOverlay.style.opacity = libAlpha.toFixed(3)
        libOverlay.style.transform = `translate3d(0, ${((1 - libIn) * 20 + libOut * -18).toFixed(1)}px, 0)`
        libOverlay.classList.toggle('is-visible', libAlpha > 0.4)

        const phaseIdx = p < 0.33 ? 0 : p < 0.44 ? 1 : 2
        if (phaseIdx !== lastPhaseIdx) {
          lastPhaseIdx = phaseIdx
          phaseBtns.forEach((b, i) => {
            const on = i === phaseIdx
            b.classList.toggle('is-active', on)
            b.setAttribute('aria-selected', on ? 'true' : 'false')
          })
        }

        // 5) 第三幕：智能片单直接浮在同一面海报墙前（0.55 → 0.88）
        const smartIn = smoothstep(0.54, 0.62, p)
        const smartOut = smoothstep(0.84, 0.91, p)
        const smartAlpha = clamp(smartIn * (1 - smartOut))
        smartLayer.style.opacity = smartAlpha.toFixed(3)
        smartLayer.style.transform = `translate3d(0, ${((1 - smartIn) * 24 + smartOut * -20).toFixed(1)}px, 0)`
        smartLayer.classList.toggle('is-active', smartAlpha > 0.5)

        // 6) 末尾推近：从海报墙中央迎面放大《盐湖校音日》无缝接上第四幕播放器（0.86 → 1.0）
        const bridgeP = smoothstep(0.86, 0.99, p)
        pushinBridge.style.opacity = bridgeP.toFixed(3)
        pushinBridge.style.transform = `scale(${lerp(0.28, 1.02, bridgeP).toFixed(4)})`
        pushinBridge.style.borderRadius = `${lerp(22, 0, bridgeP).toFixed(1)}px`
      }
    }

    // --- 第四幕：轻缓电影推镜 ---
    if (actPlayer && y + vh >= metrics.playerTop && y <= metrics.playerTop + metrics.playerHeight) {
      const prog = clamp((y + vh - metrics.playerTop) / (vh + metrics.playerHeight))
      actPlayer.style.setProperty('--player-dolly', lerp(1.0, 1.055, prog).toFixed(4))
    }

    // --- 第六幕：真正满屏影片直接缩进实体手机播放器（仅桌面端滚动驱动） ---
    if (!isMobile && actHandoff && handoffSticky && handoffFs && handoffCopy && handoffPhone) {
      const scrollP = clamp((y - metrics.handoffTop) / metrics.handoffSpan)
      const t = manualHandoffOverride === 'phone'
        ? 1
        : manualHandoffOverride === 'screen'
          ? 0
          : smoothstep(0.10, 0.68, scrollP)

      if (Math.abs(t - lastHandoffT) > 0.001) {
        lastHandoffT = t
        const docked = t >= 0.96
        const flying = t > 0.03 && !docked

        handoffSticky.classList.toggle('is-flying', flying)
        handoffSticky.classList.toggle('is-phone', t > 0.62)

        // 满屏影片层从 scale(1) 平移缩放严丝合缝落入手机屏幕槽
        handoffFs.style.opacity = docked ? '0' : '1'
        handoffFs.style.transform = `translate3d(${(metrics.hoDx * t).toFixed(1)}px, ${(metrics.hoDy * t).toFixed(1)}px, 0) scale(${lerp(1, metrics.hoSx, t).toFixed(4)}, ${lerp(1, metrics.hoSy, t).toFixed(4)})`
        handoffFs.style.borderRadius = `${lerp(0, 48, t).toFixed(1)}px`
        if (handoffFsHud) {
          handoffFsHud.style.opacity = clamp(1 - t * 3.2).toFixed(3)
        }

        // 左侧说明与右侧手机在影片退缩让出空间时浮现就位
        const reveal = smoothstep(0.18, 0.64, t)
        handoffCopy.style.opacity = reveal.toFixed(3)
        handoffCopy.style.transform = `translate3d(0, ${lerp(24, 0, reveal).toFixed(1)}px, 0)`
        handoffPhone.style.opacity = smoothstep(0.14, 0.48, t).toFixed(3)
        handoffPhone.style.transform = `translate3d(0, ${lerp(36, 0, reveal).toFixed(1)}px, 0) scale(${lerp(0.94, 1, reveal).toFixed(4)})`

        if (phoneState) phoneState.textContent = t > 0.62 ? payload.handoff.playing : payload.handoff.ready
      }
    }

    // --- 第七幕：影厅缓缓亮灯（暗场 bg -> 半亮 bg-half opacity 0 → 1，光束柔和呼吸，放映机与光束同锚点微移） ---
    if (actEnding && y + vh >= metrics.endingTop) {
      const ep = clamp((y + vh - metrics.endingTop) / Math.max(1, metrics.endingHeight))
      const lit = smoothstep(0.15, 0.85, ep)
      actEnding.style.setProperty('--theater-lit', lit.toFixed(3))
      actEnding.style.setProperty('--theater-beam', lerp(0.96, 0.82, lit).toFixed(3))
      actEnding.style.setProperty('--th-y', `${lerp(18, 0, lit).toFixed(1)}px`)
    }
  }

  const requestRender = () => {
    if (!rafPending) {
      rafPending = true
      requestAnimationFrame(renderScroll)
    }
  }

  measure()
  renderScroll()
  window.addEventListener('scroll', requestRender, { passive: true })
  window.addEventListener('resize', () => {
    measure()
    lastCinemaP = -1
    lastHandoffT = -1
    requestRender()
  }, { passive: true })
}

/**
 * 5. 第三幕智能片单（挂在海报墙之上：筛选飞排 + 少片居中放大 + 滚动计数）
 */
function initSmartPlaylist() {
  const root = document.querySelector<HTMLElement>('[data-smart-wall-layer]')
  if (!root) return

  const field = root.querySelector<HTMLElement>('[data-smart-field]')
  const cards = Array.from(root.querySelectorAll<HTMLElement>('[data-smart-card]'))
  const countReel = root.querySelector<HTMLElement>('[data-counter-reel]')
  const genreBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-smart-genre]'))
  const yearBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-smart-year]'))
  const excludeBtn = root.querySelector<HTMLButtonElement>('[data-smart-exclude]')
  const sortBtn = root.querySelector<HTMLButtonElement>('[data-smart-sort]')

  if (!field || !cards.length) return

  let genre = 'all'
  let yearRule = 'all'
  let excludeHorror = true
  let sortDir: 'desc' | 'asc' = 'desc'

  const moveCapsuleIndicator = (capsule: HTMLElement | null) => {
    if (!capsule) return
    const ind = capsule.querySelector<HTMLElement>('.cap-indicator')
    const active = capsule.querySelector<HTMLElement>('.cap-btn.is-active')
    if (!ind || !active) return
    const cRect = capsule.getBoundingClientRect()
    const aRect = active.getBoundingClientRect()
    ind.style.width = `${aRect.width}px`
    ind.style.transform = `translate3d(${(aRect.left - cRect.left - 5).toFixed(1)}px, 0, 0)`
  }

  const updateIndicators = () => {
    moveCapsuleIndicator(root.querySelector('[data-cap-group="genre"]'))
    moveCapsuleIndicator(root.querySelector('[data-cap-group="year"]'))
  }

  const applyFilter = (animateFlip = true) => {
    const firstRects = new Map<HTMLElement, DOMRect>()
    if (animateFlip && !REDUCED) {
      cards.forEach(c => {
        if (!c.classList.contains('is-out')) firstRects.set(c, c.getBoundingClientRect())
      })
    }

    const matched: HTMLElement[] = []
    const unmatched: HTMLElement[] = []

    cards.forEach(card => {
      const tags = (card.dataset.genres ?? '').split(',')
      const yr = Number(card.dataset.year ?? '2020')
      const passGenre = genre === 'all' || tags.includes(genre)
      const passYear = yearRule === 'all' || (yearRule === 'recent' ? yr >= 2022 : yr <= 2021)
      const passExclude = !excludeHorror || !tags.includes('horror')
      if (passGenre && passYear && passExclude) matched.push(card)
      else unmatched.push(card)
    })

    matched.sort((a, b) => {
      const ya = Number(a.dataset.year ?? '0')
      const yb = Number(b.dataset.year ?? '0')
      if (ya !== yb) return sortDir === 'desc' ? yb - ya : ya - yb
      return Number(a.dataset.order ?? '0') - Number(b.dataset.order ?? '0')
    })

    // 少片（<=4）切换居中放大饱满模式，绝不缩在左上角留大片空黑
    field.dataset.density = matched.length <= 4 ? 'few' : matched.length <= 8 ? 'mid' : 'full'

    matched.forEach(card => {
      card.classList.remove('is-out')
      card.removeAttribute('aria-hidden')
      field.appendChild(card)
    })
    unmatched.forEach(card => {
      card.classList.add('is-out')
      card.setAttribute('aria-hidden', 'true')
    })

    if (countReel) countReel.style.setProperty('--count-idx', String(matched.length))

    if (animateFlip && !REDUCED) {
      matched.forEach((card, idx) => {
        const last = card.getBoundingClientRect()
        const first = firstRects.get(card)
        card.style.transition = 'none'
        if (first && first.width > 0) {
          const dx = first.left - last.left
          const dy = first.top - last.top
          const sx = first.width / Math.max(last.width, 1)
          const sy = first.height / Math.max(last.height, 1)
          if (Math.abs(dx) > 1 || Math.abs(dy) > 1 || Math.abs(sx - 1) > 0.02) {
            card.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`
            void card.offsetWidth
            card.style.transition = `transform 460ms cubic-bezier(0.2, 1.06, 0.32, 1) ${Math.min(idx * 28, 160)}ms`
            card.style.transform = 'translate3d(0, 0, 0) scale(1)'
          }
        } else {
          card.style.opacity = '0'
          card.style.transform = 'translate3d(0, 30px, -140px) scale(0.76)'
          void card.offsetWidth
          card.style.transition = `transform 480ms cubic-bezier(0.2, 1.06, 0.32, 1) ${Math.min(idx * 34, 180)}ms, opacity 320ms cubic-bezier(0.16, 1, 0.3, 1) ${Math.min(idx * 34, 180)}ms`
          card.style.opacity = '1'
          card.style.transform = 'translate3d(0, 0, 0) scale(1)'
        }
      })
    }
  }

  genreBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      genre = btn.dataset.smartGenre ?? 'all'
      genreBtns.forEach(b => {
        const on = b === btn
        b.classList.toggle('is-active', on)
        b.setAttribute('aria-pressed', on ? 'true' : 'false')
      })
      updateIndicators()
      applyFilter(true)
    })
  })

  yearBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      yearRule = btn.dataset.smartYear ?? 'all'
      yearBtns.forEach(b => {
        const on = b === btn
        b.classList.toggle('is-active', on)
        b.setAttribute('aria-pressed', on ? 'true' : 'false')
      })
      updateIndicators()
      applyFilter(true)
    })
  })

  if (excludeBtn) {
    excludeBtn.addEventListener('click', () => {
      excludeHorror = !excludeHorror
      excludeBtn.classList.toggle('is-active', excludeHorror)
      excludeBtn.setAttribute('aria-pressed', excludeHorror ? 'true' : 'false')
      applyFilter(true)
    })
  }

  if (sortBtn) {
    sortBtn.addEventListener('click', () => {
      sortDir = sortDir === 'desc' ? 'asc' : 'desc'
      sortBtn.textContent = sortDir === 'desc' ? (sortBtn.dataset.labelDesc ?? '新到旧') : (sortBtn.dataset.labelAsc ?? '旧到新')
      applyFilter(true)
    })
  }

  window.addEventListener('resize', updateIndicators, { passive: true })
  requestAnimationFrame(() => {
    updateIndicators()
    applyFilter(false)
  })
}

/**
 * 6. 第四幕：满屏视频播放器（按需启停 rAF）
 */
function initVideoPlayer(payload: HomeV3Payload) {
  const root = document.querySelector<HTMLElement>('[data-act-player]')
  if (!root) return

  const stills = Array.from(root.querySelectorAll<HTMLImageElement>('[data-player-still]'))
  const scrubHit = root.querySelector<HTMLElement>('[data-player-scrubber]')
  const scrubSegs = Array.from(root.querySelectorAll<HTMLElement>('[data-seg-idx]'))
  const tipTime = root.querySelector<HTMLElement>('[data-scrub-time]')
  const tipChap = root.querySelector<HTMLElement>('[data-scrub-chap]')
  const timeEl = root.querySelector<HTMLElement>('[data-player-time]')
  const chapNameEl = root.querySelector<HTMLElement>('[data-player-chap]')
  const toggleBtn = root.querySelector<HTMLButtonElement>('[data-player-toggle]')
  const skipBtn = root.querySelector<HTMLButtonElement>('[data-skip-intro]')
  const danmakuBtn = root.querySelector<HTMLButtonElement>('[data-danmaku-toggle]')
  const danmakuLayer = root.querySelector<HTMLElement>('[data-danmaku-layer]')
  const subBtn = root.querySelector<HTMLButtonElement>('[data-sub-toggle]')
  const subBox = root.querySelector<HTMLElement>('[data-player-subs]')
  const subZh = root.querySelector<HTMLElement>('[data-sub-zh]')
  const subEn = root.querySelector<HTMLElement>('[data-sub-en]')
  const speedBtn = root.querySelector<HTMLButtonElement>('[data-speed-toggle]')
  const chapBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-jump-chap]'))

  const TOTAL_SEC = 520
  const SPEEDS = [1, 1.25, 1.5, 2]
  let pct = 10
  let playing = !REDUCED
  let scrubbing = false
  let subModeIdx = 0
  let speedIdx = 0
  let danmakuOn = !REDUCED
  let dmIndex = 0
  let inView = false
  let rafId = 0
  let lastTick = performance.now()
  let lastDmAt = 0

  const fmt = (sec: number) => {
    const s = Math.max(0, Math.round(sec))
    return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
  }

  const getChapterIndex = (p: number) => {
    const idx = payload.chapters.findIndex(c => p >= c.start && p < c.end)
    return idx === -1 ? payload.chapters.length - 1 : idx
  }

  const syncPlayerUI = () => {
    const cIdx = getChapterIndex(pct)
    const chap = payload.chapters[cIdx]
    const curSec = (pct / 100) * TOTAL_SEC

    if (scrubHit) {
      scrubHit.style.setProperty('--scrub-pct', `${pct.toFixed(2)}%`)
      scrubHit.setAttribute('aria-valuenow', String(Math.round(pct)))
    }
    if (tipTime) tipTime.textContent = fmt(curSec)
    if (tipChap) tipChap.textContent = chap.label
    if (timeEl) timeEl.textContent = `${fmt(curSec)} / ${fmt(TOTAL_SEC)}`
    if (chapNameEl) chapNameEl.textContent = chap.label

    scrubSegs.forEach((seg, i) => {
      const ch = payload.chapters[i]
      seg.style.setProperty('--seg-fill', clamp((pct - ch.start) / Math.max(1, ch.end - ch.start)).toFixed(4))
    })

    stills.forEach((img, i) => img.classList.toggle('is-active', i === cIdx))
    chapBtns.forEach((btn, i) => btn.classList.toggle('is-active', i === cIdx))

    const sub = payload.subtitles.find(s => pct >= s.start && pct <= s.end) ?? payload.subtitles[0]
    if (subZh) subZh.textContent = sub.zh
    if (subEn) {
      subEn.textContent = sub.en
      subEn.hidden = !sub.en
    }

    if (skipBtn) {
      const inIntro = pct < payload.chapters[0].end
      skipBtn.classList.toggle('is-hidden', !inIntro && skipBtn.dataset.justSkipped !== '1')
    }
  }

  const spawnDanmaku = () => {
    if (!danmakuLayer || !danmakuOn || REDUCED) return
    const text = payload.danmakuLines[dmIndex % payload.danmakuLines.length]
    dmIndex++
    const node = document.createElement('span')
    node.className = 'dm-line'
    node.textContent = text
    node.style.top = `${14 + (dmIndex % 3) * 26}%`
    node.style.setProperty('--dm-dur', `${9.5 + (dmIndex % 3) * 1.4}s`)
    danmakuLayer.appendChild(node)
    node.addEventListener('animationend', () => node.remove())
  }

  const loop = (now: number) => {
    rafId = 0
    if (!inView || !playing || REDUCED) return
    if (!scrubbing && document.visibilityState === 'visible') {
      const dt = Math.min(0.1, (now - lastTick) / 1000)
      pct = (pct + dt * 0.85 * SPEEDS[speedIdx]) % 100
      syncPlayerUI()
      if (danmakuOn && now - lastDmAt > 2600) {
        lastDmAt = now
        spawnDanmaku()
      }
    }
    lastTick = now
    rafId = requestAnimationFrame(loop)
  }

  const ensureLoop = () => {
    if (!rafId && inView && playing && !REDUCED) {
      lastTick = performance.now()
      rafId = requestAnimationFrame(loop)
    }
  }

  const pctFromPointer = (clientX: number) => {
    if (!scrubHit) return pct
    const r = scrubHit.getBoundingClientRect()
    return clamp((clientX - r.left) / Math.max(r.width, 1)) * 100
  }

  if (scrubHit) {
    scrubHit.addEventListener('pointerdown', e => {
      scrubbing = true
      scrubHit.classList.add('is-scrubbing')
      scrubHit.setPointerCapture(e.pointerId)
      pct = pctFromPointer(e.clientX)
      syncPlayerUI()
    })
    scrubHit.addEventListener('pointermove', e => {
      if (!scrubbing) return
      pct = pctFromPointer(e.clientX)
      syncPlayerUI()
    })
    const endScrub = () => {
      if (!scrubbing) return
      scrubbing = false
      scrubHit.classList.remove('is-scrubbing')
    }
    scrubHit.addEventListener('pointerup', endScrub)
    scrubHit.addEventListener('pointercancel', endScrub)
    scrubHit.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { e.preventDefault(); pct = clamp(pct + 4, 0, 100); syncPlayerUI() }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); pct = clamp(pct - 4, 0, 100); syncPlayerUI() }
    })
  }

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      playing = !playing
      root.classList.toggle('is-paused', !playing)
      ensureLoop()
    })
  }

  if (skipBtn) {
    skipBtn.addEventListener('click', () => {
      pct = payload.chapters[1].start + 1
      skipBtn.textContent = payload.introSkipped
      skipBtn.dataset.justSkipped = '1'
      syncPlayerUI()
      window.setTimeout(() => {
        skipBtn.dataset.justSkipped = '0'
        skipBtn.textContent = payload.skipIntro
        syncPlayerUI()
      }, 1100)
    })
  }

  chapBtns.forEach((btn, idx) => {
    btn.addEventListener('click', () => { pct = payload.chapters[idx].start + 1; syncPlayerUI() })
  })

  if (danmakuBtn && danmakuLayer) {
    danmakuBtn.addEventListener('click', () => {
      danmakuOn = !danmakuOn
      danmakuBtn.classList.toggle('is-on', danmakuOn)
      danmakuBtn.setAttribute('aria-pressed', danmakuOn ? 'true' : 'false')
      danmakuLayer.classList.toggle('is-off', !danmakuOn)
    })
  }

  if (subBtn && subBox) {
    subBtn.addEventListener('click', () => {
      subModeIdx = (subModeIdx + 1) % payload.subtitleModes.length
      subBtn.textContent = payload.subtitleModes[subModeIdx]
      subBox.classList.toggle('is-zh-only', subModeIdx === 1)
      subBox.classList.toggle('is-off', subModeIdx === 2)
      subBtn.classList.toggle('is-on', subModeIdx !== 2)
    })
  }

  if (speedBtn) {
    speedBtn.addEventListener('click', () => {
      speedIdx = (speedIdx + 1) % SPEEDS.length
      speedBtn.textContent = `${SPEEDS[speedIdx]}×`
    })
  }

  const io = new IntersectionObserver(entries => {
    inView = entries[0]?.isIntersecting ?? false
    if (inView) ensureLoop()
  }, { threshold: 0.12 })
  io.observe(root)

  syncPlayerUI()
}

/**
 * 7. 第五幕：音乐（专辑封面本体放大虚化流动 + 换专辑同步换封面/颜色/逐字歌词/总时长）
 */
function initMusicStage(payload: HomeV3Payload) {
  const root = document.querySelector<HTMLElement>('[data-act-music]')
  if (!root || !payload.albums.length) return

  const lyricsBox = root.querySelector<HTMLElement>('[data-lyrics-stage]')
  const toggleBtn = root.querySelector<HTMLButtonElement>('[data-music-toggle]')
  const prevBtn = root.querySelector<HTMLButtonElement>('[data-music-prev]')
  const nextBtn = root.querySelector<HTMLButtonElement>('[data-music-next]')
  const transBtn = root.querySelector<HTMLButtonElement>('[data-music-trans]')
  const scrub = root.querySelector<HTMLElement>('[data-music-scrub]')
  const curEl = root.querySelector<HTMLElement>('[data-music-cur]')
  const durEl = root.querySelector<HTMLElement>('[data-music-dur]')
  const bgCoverImg = root.querySelector<HTMLImageElement>('[data-music-bg-cover]')
  const coverImg = root.querySelector<HTMLImageElement>('[data-music-cover]')
  const titleEl = root.querySelector<HTMLElement>('[data-music-title]')
  const artistEl = root.querySelector<HTMLElement>('[data-music-artist]')
  const albumBtns = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-album-pick]'))

  let albumIdx = 0
  let currentLyrics = payload.albums[0].lyrics
  let loopEnd = currentLyrics[currentLyrics.length - 1]?.end ?? 26.6
  let time = 6.2
  let playing = !REDUCED
  let scrubbing = false
  let inView = false
  let rafId = 0
  let lastNow = performance.now()
  let rows: HTMLButtonElement[] = []
  let wordSpans: HTMLElement[][] = []

  const fmt = (sec: number) => {
    const s = Math.max(0, Math.floor(sec))
    return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
  }

  const bindLyricsDom = () => {
    if (!lyricsBox) return
    rows = Array.from(lyricsBox.querySelectorAll<HTMLButtonElement>('[data-lyric-row]'))
    wordSpans = rows.map(r => Array.from(r.querySelectorAll<HTMLElement>('[data-word-idx]')))
    rows.forEach((row, i) => {
      row.onclick = () => {
        time = currentLyrics[i].start + 0.08
        syncLyrics()
      }
    })
  }

  const renderLyricsForAlbum = (alb: AlbumTrackData) => {
    if (!lyricsBox) return
    currentLyrics = alb.lyrics
    loopEnd = currentLyrics[currentLyrics.length - 1]?.end ?? 26.6
    lyricsBox.innerHTML = currentLyrics.map((line, li) => {
      const wordsHtml = line.words.map((w, wi) => `<span class="lyric-w" data-word-idx="${wi}">${w.text}</span>`).join(payload.wordJoiner)
      const transHtml = line.translation ? `<span class="lyric-trans">${line.translation}</span>` : ''
      return `<button type="button" class="lyric-row" data-lyric-row="${li}"><span class="lyric-words">${wordsHtml}</span>${transHtml}</button>`
    }).join('')
    bindLyricsDom()
  }

  const syncLyrics = () => {
    const pct = clamp(time / loopEnd) * 100
    root.style.setProperty('--m-pct', `${pct.toFixed(2)}%`)
    if (curEl) curEl.textContent = fmt(time)
    if (scrub) scrub.setAttribute('aria-valuenow', String(Math.round(pct)))

    let activeLine = 0
    currentLyrics.forEach((line, i) => { if (time >= line.start) activeLine = i })

    rows.forEach((row, i) => {
      row.classList.toggle('is-active', i === activeLine)
      row.classList.toggle('is-near', Math.abs(i - activeLine) === 1)
      const spans = wordSpans[i]
      const line = currentLyrics[i]
      if (!spans || !line) return
      spans.forEach((sp, wi) => {
        const w = line.words[wi]
        sp.classList.toggle('is-lit', time >= w.start)
        sp.classList.toggle('is-now', time >= w.start && time < w.end)
      })
    })
  }

  const tick = (now: number) => {
    rafId = 0
    if (!inView || !playing || REDUCED) return
    if (!scrubbing && document.visibilityState === 'visible') {
      const dt = Math.min(0.1, (now - lastNow) / 1000)
      time = (time + dt) % loopEnd
      syncLyrics()
    }
    lastNow = now
    rafId = requestAnimationFrame(tick)
  }

  const ensureTick = () => {
    if (!rafId && inView && playing && !REDUCED) {
      lastNow = performance.now()
      rafId = requestAnimationFrame(tick)
    }
  }

  albumBtns.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      const alb = payload.albums[idx]
      if (!alb || idx === albumIdx) return
      albumIdx = idx
      albumBtns.forEach((b, i) => {
        b.classList.toggle('is-active', i === idx)
        b.setAttribute('aria-pressed', i === idx ? 'true' : 'false')
      })
      root.style.setProperty('--m-accent', alb.accent)
      root.style.setProperty('--m-deep', alb.bgDeep)
      if (coverImg && alb.cover) {
        coverImg.src = alb.cover
        coverImg.alt = `${alb.title} ${payload.coverAltSuffix}`
      }
      if (bgCoverImg && alb.cover) bgCoverImg.src = alb.cover
      if (titleEl) titleEl.textContent = alb.title
      if (artistEl) artistEl.textContent = `${alb.artist} · ${alb.year}`
      if (durEl) durEl.textContent = alb.durationLabel
      time = 5.6
      renderLyricsForAlbum(alb)
      syncLyrics()
    })
  })

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      playing = !playing
      root.classList.toggle('is-paused', !playing)
      ensureTick()
    })
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      let cur = 0
      currentLyrics.forEach((l, i) => { if (time >= l.start) cur = i })
      time = currentLyrics[Math.max(0, cur - 1)].start + 0.08
      syncLyrics()
    })
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      let cur = 0
      currentLyrics.forEach((l, i) => { if (time >= l.start) cur = i })
      time = currentLyrics[(cur + 1) % currentLyrics.length].start + 0.08
      syncLyrics()
    })
  }

  if (transBtn) {
    transBtn.addEventListener('click', () => {
      const off = root.classList.toggle('is-trans-off')
      transBtn.classList.toggle('is-on', !off)
      transBtn.setAttribute('aria-pressed', off ? 'false' : 'true')
    })
  }

  if (scrub) {
    const updateFromX = (x: number) => {
      const track = scrub.querySelector<HTMLElement>('.m-track')
      if (!track) return
      const r = track.getBoundingClientRect()
      time = clamp((x - r.left) / Math.max(r.width, 1)) * loopEnd
      syncLyrics()
    }
    scrub.addEventListener('pointerdown', e => {
      scrubbing = true
      scrub.setPointerCapture(e.pointerId)
      updateFromX(e.clientX)
    })
    scrub.addEventListener('pointermove', e => { if (scrubbing) updateFromX(e.clientX) })
    const stop = () => { scrubbing = false }
    scrub.addEventListener('pointerup', stop)
    scrub.addEventListener('pointercancel', stop)
    scrub.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight') { e.preventDefault(); time = clamp(time + 1.5, 0, loopEnd); syncLyrics() }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); time = clamp(time - 1.5, 0, loopEnd); syncLyrics() }
    })
  }

  const io = new IntersectionObserver(entries => {
    inView = entries[0]?.isIntersecting ?? false
    if (inView) ensureTick()
  }, { threshold: 0.12 })
  io.observe(root)

  bindLyricsDom()
  syncLyrics()
}

/**
 * 8. 第六幕：换设备持续走时 + 手动切换按钮
 */
function initHandoffClock(payload: HomeV3Payload) {
  const root = document.querySelector<HTMLElement>('[data-act-handoff]')
  if (!root) return

  const toggleBtn = root.querySelector<HTMLButtonElement>('[data-handoff-toggle]')
  const timeNodes = Array.from(root.querySelectorAll<HTMLElement>('[data-ho-time]'))

  let sec = 38 * 60 + 14
  let forcedPhone = false
  let inView = false

  const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`

  const paintTime = () => {
    const label = fmt(sec)
    timeNodes.forEach(n => { n.textContent = label })
    root.style.setProperty('--ho-prog', `${((sec / (126 * 60)) * 100).toFixed(2)}%`)
  }

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      forcedPhone = !forcedPhone
      toggleBtn.textContent = forcedPhone ? payload.handoff.toScreen : payload.handoff.toPhone
      window.dispatchEvent(new CustomEvent('fyms:handoff-override', { detail: forcedPhone ? 'phone' : 'screen' }))
    })
  }

  const io = new IntersectionObserver(entries => {
    inView = entries[0]?.isIntersecting ?? false
  }, { threshold: 0.1 })
  io.observe(root)

  paintTime()
  if (!REDUCED) {
    window.setInterval(() => {
      if (inView && document.visibilityState === 'visible') {
        sec = (sec + 1) % (126 * 60)
        paintTime()
      }
    }, 1000)
  }
}

/**
 * 9. 第七幕：部署命令一键复制 + 移动菜单关闭
 */
function initEndingAndNav(payload: HomeV3Payload) {
  const copyBtn = document.querySelector<HTMLButtonElement>('[data-copy-install]')
  const codeEl = document.querySelector<HTMLElement>('[data-install-code]')
  const labelEl = copyBtn?.querySelector<HTMLElement>('[data-copy-label]')

  if (copyBtn && codeEl && labelEl) {
    copyBtn.addEventListener('click', async () => {
      const text = codeEl.textContent ?? ''
      try {
        await navigator.clipboard.writeText(text)
      } catch {
        const area = document.createElement('textarea')
        area.value = text
        area.style.position = 'fixed'
        area.style.opacity = '0'
        document.body.appendChild(area)
        area.select()
        document.execCommand('copy')
        area.remove()
      }
      copyBtn.classList.add('is-copied')
      labelEl.textContent = payload.copyLabels.copied
      window.setTimeout(() => {
        copyBtn.classList.remove('is-copied')
        labelEl.textContent = payload.copyLabels.copy
      }, 2000)
    })
  }

  const menu = document.querySelector<HTMLDetailsElement>('.v3-menu')
  if (menu) {
    window.addEventListener('click', e => {
      if (!menu.contains(e.target as Node)) menu.open = false
    })
    window.addEventListener('keydown', e => {
      if (e.key === 'Escape' && menu.open) {
        menu.open = false
        menu.querySelector('summary')?.focus()
      }
    })
  }
}

function boot() {
  const payload = readPayload()
  if (!payload) return
  setupLiquidGlassRefraction()
  initGlassSpecularHover()
  initBrandBeam()
  initHeroStage(payload)
  initCinemaScrollCamera(payload)
  initSmartPlaylist()
  initVideoPlayer(payload)
  initMusicStage(payload)
  initHandoffClock(payload)
  initEndingAndNav(payload)
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true })
} else {
  boot()
}
