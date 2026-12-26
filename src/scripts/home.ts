/**
 * FYMS 首页交互与功能演示脚本（纯 TypeScript，零外部动画库）
 * - 暗室放映主舞台：开场亮幕、7 秒自动轮播与进度条、悬停/聚焦/点击/离视口暂停、光束浮尘 canvas
 * - 目录变海报墙：整块钉住滚动驱动（可逆）、仅位移不缩放文字、动画后清除 transform 保持文字像素清晰
 * - 影院播放器、音乐逐字歌词、智能片单 FLIP、收听统计与插件、跨端续播接力
 */

interface HeroFilm {
  id: string
  title: string
  originalTitle: string
  year: number
  durationMin: number
  region: string
  genres: string[]
  synopsis: string
  accent: string
  bgDeep: string
  toneSecondary: string
  backdrop: string
  poster: string
}

interface HomePayload {
  heroFilms: HeroFilm[]
  chapters: { label: string; start: number; end: number }[]
  subtitles: { start: number; end: number; en: string; zh: string }[]
  subtitleModes: [string, string, string]
  danmakuLines: string[]
  skipIntro: string
  introSkipped: string
  lyrics: { start: number; end: number; words: { text: string; start: number; end: number }[]; translation: string }[]
  trackDuration: number
  stats: {
    month: { hours: number; minutes: number; songs: number; artists: number; days: number; topPlays: number; bars: number[]; labels: string[]; period: string; summary: string }
    year: { hours: number; minutes: number; songs: number; artists: number; days: number; topPlays: number; bars: number[]; labels: string[]; period: string; summary: string }
  }
  handoff: { toPhone: string; toDesk: string }
}

const dataEl = document.getElementById('fyms-home-data')
if (dataEl?.textContent) {
  const data = JSON.parse(dataEl.textContent) as HomePayload
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches
  const room = document.querySelector<HTMLElement>('[data-home-room]')

  const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v))
  const fmtTime = (sec: number) => {
    const s = Math.max(0, Math.floor(sec))
    const m = Math.floor(s / 60)
    const r = s % 60
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`
  }

  /**
   * 仅位移不缩放的清晰 FLIP 动画（避免文字缩放出现锯齿发糊，结束后不残留 transform/will-change）
   */
  function flipTranslateOnly(elements: HTMLElement[], mutate: () => void, duration = 340) {
    if (reducedMotion) {
      mutate()
      return
    }
    const first = new Map<HTMLElement, DOMRect>()
    for (const el of elements) {
      if (el.offsetParent) first.set(el, el.getBoundingClientRect())
    }
    mutate()
    for (const el of elements) {
      if (!el.offsetParent) continue
      const after = el.getBoundingClientRect()
      const before = first.get(el)
      if (!before) {
        el.animate(
          [
            { opacity: 0, transform: 'translate3d(0, 10px, 0)' },
            { opacity: 1, transform: 'translate3d(0, 0, 0)' },
          ],
          { duration: 260, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' },
        )
        continue
      }
      const dx = Math.round(before.left - after.left)
      const dy = Math.round(before.top - after.top)
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) continue
      const anim = el.animate(
        [
          { transform: `translate3d(${dx}px, ${dy}px, 0)` },
          { transform: 'translate3d(0, 0, 0)' },
        ],
        { duration, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' },
      )
      anim.onfinish = () => {
        el.style.transform = ''
        el.style.willChange = ''
      }
    }
  }

  /* =========================================================
     1. 暗室放映主舞台：7 秒自动切片 + 悬停/聚焦/点击/离视口暂停 + 浮尘光束
     ========================================================= */
  {
    const stageShell = document.querySelector<HTMLElement>('[data-hero-stage]')
    const bgs = [...document.querySelectorAll<HTMLElement>('[data-hero-bg]')]
    const picks = [...document.querySelectorAll<HTMLButtonElement>('[data-hero-pick]')]
    const stripBars = [...document.querySelectorAll<HTMLElement>('[data-strip-bar]')]
    const infoBox = document.querySelector<HTMLElement>('[data-hero-info]')
    const elTitle = document.querySelector<HTMLElement>('[data-hero-title]')
    const elYear = document.querySelector<HTMLElement>('[data-hero-year]')
    const elDur = document.querySelector<HTMLElement>('[data-hero-dur]')
    const elGenre = document.querySelector<HTMLElement>('[data-hero-genre]')
    const elSyn = document.querySelector<HTMLElement>('[data-hero-synopsis]')
    const elCaptionTitle = document.querySelector<HTMLElement>('[data-stage-caption-title]')
    const elIdx = document.querySelector<HTMLElement>('[data-stage-idx]')
    const favBtn = document.querySelector<HTMLButtonElement>('[data-hero-fav]')
    const detailBtn = document.querySelector<HTMLButtonElement>('[data-hero-detail-btn]')
    const drawer = document.querySelector<HTMLElement>('[data-hero-drawer]')
    const drawerClose = document.querySelector<HTMLButtonElement>('[data-drawer-close]')
    const prevBtn = document.querySelector<HTMLButtonElement>('[data-hero-prev]')
    const nextBtn = document.querySelector<HTMLButtonElement>('[data-hero-next]')
    const dustCanvas = document.querySelector<HTMLCanvasElement>('[data-beam-dust]')

    const AUTO_MS = 7000
    const likedIds = new Set<string>()
    let activeIdx = 0
    let swapTimer = 0
    let heroInView = true
    let isHovered = false
    let isFocused = false
    let userPicked = false
    let drawerOpen = false
    let autoElapsed = 0
    let lastHeroTs = 0

    function syncDrawer(film: HeroFilm) {
      const set = (sel: string, val: string) => {
        const node = document.querySelector<HTMLElement>(sel)
        if (node) node.textContent = val
      }
      set('[data-drawer-title]', film.title)
      set('[data-drawer-poster-title]', film.title)
      set('[data-drawer-orig]', film.originalTitle)
      set('[data-drawer-meta]', `${film.year} · ${film.region} · ${film.durationMin} 分钟`)
      set('[data-drawer-syn]', film.synopsis)
      const posterImg = document.querySelector<HTMLImageElement>('[data-drawer-poster-img]')
      if (posterImg && film.poster) posterImg.src = film.poster
      const tagsEl = document.querySelector<HTMLElement>('[data-drawer-tags]')
      if (tagsEl) tagsEl.innerHTML = film.genres.map(g => `<span>${g}</span>`).join('')
    }

    function updateStripProgress() {
      stripBars.forEach((bar, i) => {
        if (i !== activeIdx) {
          bar.style.transform = 'scaleX(0)'
        } else if (userPicked || reducedMotion) {
          bar.style.transform = 'scaleX(1)'
        } else {
          bar.style.transform = `scaleX(${clamp(autoElapsed / AUTO_MS, 0.04, 1)})`
        }
      })
    }

    function selectFilm(nextIdx: number, manual = false) {
      const idx = (nextIdx + data.heroFilms.length) % data.heroFilms.length
      if (manual) userPicked = true
      if (idx === activeIdx) {
        updateStripProgress()
        return
      }
      activeIdx = idx
      autoElapsed = 0
      const film = data.heroFilms[idx]

      if (room) {
        room.style.setProperty('--film-accent', film.accent)
        room.style.setProperty('--film-deep', film.bgDeep)
        room.style.setProperty('--film-sec', film.toneSecondary)
      }

      bgs.forEach((bg, i) => bg.classList.toggle('is-active', i === idx))
      picks.forEach((btn, i) => {
        btn.classList.toggle('is-active', i === idx)
        btn.setAttribute('aria-selected', i === idx ? 'true' : 'false')
      })

      if (elCaptionTitle) elCaptionTitle.textContent = film.title
      if (elIdx) elIdx.textContent = `${idx + 1} / ${data.heroFilms.length}`
      if (favBtn) {
        const liked = likedIds.has(film.id)
        favBtn.classList.toggle('is-liked', liked)
        favBtn.setAttribute('aria-pressed', liked ? 'true' : 'false')
      }
      syncDrawer(film)
      updateStripProgress()

      clearTimeout(swapTimer)
      if (infoBox && !reducedMotion) {
        infoBox.classList.add('is-swapping')
        swapTimer = window.setTimeout(() => {
          if (elTitle) elTitle.textContent = film.title
          if (elYear) elYear.textContent = String(film.year)
          if (elDur) elDur.textContent = `${film.durationMin} 分钟`
          if (elGenre) elGenre.textContent = film.genres.join(' / ')
          if (elSyn) elSyn.textContent = film.synopsis
          infoBox.classList.remove('is-swapping')
        }, 120)
      } else {
        if (elTitle) elTitle.textContent = film.title
        if (elYear) elYear.textContent = String(film.year)
        if (elDur) elDur.textContent = `${film.durationMin} 分钟`
        if (elGenre) elGenre.textContent = film.genres.join(' / ')
        if (elSyn) elSyn.textContent = film.synopsis
      }
    }

    picks.forEach((btn, idx) => {
      btn.addEventListener('click', () => selectFilm(idx, true))
      btn.addEventListener('keydown', e => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault()
          const target = (idx + (e.key === 'ArrowRight' ? 1 : -1) + picks.length) % picks.length
          picks[target].focus()
          selectFilm(target, true)
        }
      })
    })
    prevBtn?.addEventListener('click', () => selectFilm(activeIdx - 1, true))
    nextBtn?.addEventListener('click', () => selectFilm(activeIdx + 1, true))

    favBtn?.addEventListener('click', () => {
      const film = data.heroFilms[activeIdx]
      if (likedIds.has(film.id)) likedIds.delete(film.id)
      else likedIds.add(film.id)
      const liked = likedIds.has(film.id)
      favBtn.classList.toggle('is-liked', liked)
      favBtn.setAttribute('aria-pressed', liked ? 'true' : 'false')
    })

    const toggleDrawer = (open: boolean) => {
      if (!drawer) return
      drawerOpen = open
      drawer.hidden = !open
      detailBtn?.setAttribute('aria-expanded', open ? 'true' : 'false')
      if (open) drawerClose?.focus()
    }
    detailBtn?.addEventListener('click', () => toggleDrawer(true))
    drawerClose?.addEventListener('click', () => toggleDrawer(false))
    drawer?.addEventListener('click', e => { if (e.target === drawer) toggleDrawer(false) })
    addEventListener('keydown', e => { if (e.key === 'Escape' && drawer && !drawer.hidden) toggleDrawer(false) })

    stageShell?.addEventListener('mouseenter', () => { isHovered = true })
    stageShell?.addEventListener('mouseleave', () => { isHovered = false })
    stageShell?.addEventListener('focusin', () => { isFocused = true })
    stageShell?.addEventListener('focusout', e => {
      if (!stageShell.contains(e.relatedTarget as Node | null)) isFocused = false
    })

    if (stageShell) {
      const heroIo = new IntersectionObserver(entries => {
        heroInView = entries[0]?.isIntersecting ?? false
        stageShell.classList.toggle('is-still-paused', !heroInView)
        lastHeroTs = 0
      }, { threshold: 0.12 })
      heroIo.observe(stageShell)
    }

    // 光束浮尘 canvas（单一画布、克制粒子数，离视口与减动效自动停）
    interface DustMote { x: number; y: number; r: number; vx: number; vy: number; a: number; phase: number }
    let dustCtx: CanvasRenderingContext2D | null = null
    let dustW = 0
    let dustH = 0
    const motes: DustMote[] = []

    function initDust() {
      if (!dustCanvas || reducedMotion) return
      const rect = dustCanvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5)
      dustW = Math.max(1, Math.floor(rect.width))
      dustH = Math.max(1, Math.floor(rect.height))
      dustCanvas.width = Math.floor(dustW * dpr)
      dustCanvas.height = Math.floor(dustH * dpr)
      dustCtx = dustCanvas.getContext('2d')
      if (dustCtx) dustCtx.setTransform(dpr, 0, 0, dpr, 0, 0)
      if (!motes.length) {
        const count = dustW < 640 ? 12 : 24
        for (let i = 0; i < count; i++) {
          motes.push({
            x: Math.random() * dustW,
            y: Math.random() * dustH,
            r: 0.9 + Math.random() * 1.4,
            vx: 4 + Math.random() * 7,
            vy: -2.5 + Math.random() * 5,
            a: 0.14 + Math.random() * 0.24,
            phase: Math.random() * Math.PI * 2,
          })
        }
      }
    }

    initDust()
    addEventListener('resize', initDust)

    function tickHero(ts: number) {
      if (heroInView && !document.hidden) {
        const dt = lastHeroTs ? Math.min(0.1, (ts - lastHeroTs) / 1000) : 0
        lastHeroTs = ts

        // 7 秒自动放映推进（悬停、聚焦、点过、弹层展开或减动效时暂停）
        if (!reducedMotion && !isHovered && !isFocused && !userPicked && !drawerOpen) {
          autoElapsed += dt * 1000
          if (autoElapsed >= AUTO_MS) {
            selectFilm(activeIdx + 1, false)
          } else {
            updateStripProgress()
          }
        }

        // 光束浮尘轻漂
        if (dustCtx && !reducedMotion && motes.length) {
          dustCtx.clearRect(0, 0, dustW, dustH)
          const tint = data.heroFilms[activeIdx].accent
          for (const m of motes) {
            m.x += m.vx * dt
            m.y += (m.vy + Math.sin(ts * 0.0008 + m.phase) * 2.2) * dt
            if (m.x > dustW + 8) m.x = -8
            if (m.y < -8) m.y = dustH + 8
            if (m.y > dustH + 8) m.y = -8
            const beamBias = clamp(1 - Math.abs(m.y / dustH - 0.35) * 1.5, 0.25, 1)
            dustCtx.globalAlpha = m.a * beamBias
            dustCtx.fillStyle = tint
            dustCtx.beginPath()
            dustCtx.arc(m.x, m.y, m.r, 0, Math.PI * 2)
            dustCtx.fill()
          }
          dustCtx.globalAlpha = 1
        }
      } else {
        lastHeroTs = 0
      }
      requestAnimationFrame(tickHero)
    }

    updateStripProgress()
    requestAnimationFrame(tickHero)
  }

  /* =========================================================
     2. 目录变海报墙：整块钉住滚动驱动 + 清晰文字无锯齿
     ========================================================= */
  {
    const section = document.querySelector<HTMLElement>('[data-lib-section]')
    const win = document.querySelector<HTMLElement>('[data-lib-window]')
    const canvas = document.querySelector<HTMLElement>('[data-lib-canvas]')
    const items = [...document.querySelectorAll<HTMLElement>('[data-lib-item]')]
    const beats = [...document.querySelectorAll<HTMLButtonElement>('[data-lib-beat]')]
    const modeBtns = [...document.querySelectorAll<HTMLButtonElement>('[data-lib-mode]')]
    const sortBtns = [...document.querySelectorAll<HTMLButtonElement>('[data-lib-sort]')]
    const progressEl = document.querySelector<HTMLElement>('[data-lib-progress]')

    let currentMode: 'folder' | 'wall' = 'wall'
    let manualOverride = false

    function setLibMode(mode: 'folder' | 'wall', animate = true) {
      if (!win || mode === currentMode) return
      currentMode = mode
      const update = () => {
        win.dataset.state = mode
        modeBtns.forEach(b => {
          const active = b.dataset.libMode === mode
          b.classList.toggle('is-active', active)
          b.setAttribute('aria-selected', active ? 'true' : 'false')
        })
      }
      if (animate && !reducedMotion) {
        update()
        // 切换形态时只用微幅位移 + 淡入（不缩放文字，避免栅格化锯齿）
        items.forEach((el, i) => {
          const anim = el.animate(
            [
              { opacity: 0, transform: 'translate3d(0, 12px, 0)' },
              { opacity: 1, transform: 'translate3d(0, 0, 0)' },
            ],
            { duration: 300, delay: i * 24, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'backwards' },
          )
          anim.onfinish = () => {
            el.style.transform = ''
            el.style.willChange = ''
          }
        })
      } else {
        update()
      }
    }

    function activateBeat(idx: number) {
      beats.forEach((b, i) => {
        const on = i === idx
        b.classList.toggle('is-active', on)
        b.setAttribute('aria-selected', on ? 'true' : 'false')
      })
    }

    modeBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        manualOverride = true
        const target = btn.dataset.libMode === 'folder' ? 'folder' : 'wall'
        setLibMode(target, true)
        activateBeat(target === 'folder' ? 0 : 2)
        win?.classList.remove('is-scanning')
        if (progressEl) progressEl.style.transform = `scaleX(${target === 'folder' ? 0.25 : 1})`
      })
    })

    beats.forEach((btn, idx) => {
      btn.addEventListener('click', () => {
        manualOverride = true
        activateBeat(idx)
        win?.classList.toggle('is-scanning', idx === 1)
        setLibMode(idx === 0 ? 'folder' : 'wall', true)
        if (progressEl) progressEl.style.transform = `scaleX(${idx === 0 ? 0.25 : idx === 1 ? 0.62 : 1})`
      })
    })

    sortBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        if (!canvas) return
        const sortBy = btn.dataset.libSort || 'default'
        sortBtns.forEach(b => b.classList.toggle('is-active', b === btn))
        const sorted = [...items].sort((a, b) => {
          if (sortBy === 'year') return Number(b.dataset.year) - Number(a.dataset.year)
          return Number(a.dataset.index) - Number(b.dataset.index)
        })
        flipTranslateOnly(items, () => {
          for (const el of sorted) canvas.appendChild(el)
        }, 340)
      })
    })

    if (section && win && !reducedMotion) {
      let rafId = 0
      const updateScroll = () => {
        rafId = 0
        if (innerWidth < 960 || manualOverride) return
        const rect = section.getBoundingClientRect()
        const span = Math.max(1, section.offsetHeight - innerHeight)
        const p = clamp(-rect.top / span, 0, 1)

        if (progressEl) progressEl.style.transform = `scaleX(${Math.max(0.08, p)})`
        const beatIdx = p < 0.34 ? 0 : p < 0.66 ? 1 : 2
        activateBeat(beatIdx)
        win.classList.toggle('is-scanning', p >= 0.26 && p < 0.54)
        setLibMode(p < 0.42 ? 'folder' : 'wall', true)
      }
      const onScroll = () => { if (!rafId) rafId = requestAnimationFrame(updateScroll) }
      addEventListener('scroll', onScroll, { passive: true })
      addEventListener('resize', () => {
        manualOverride = false
        onScroll()
      })
      updateScroll()
    }
  }

  /* =========================================================
     3A. 影院视频播放器（视口内运行，离开视口自动暂停）
     ========================================================= */
  {
    const player = document.querySelector<HTMLElement>('[data-video-player]')
    if (player) {
      const frame = player.querySelector<HTMLElement>('[data-player-frame]')
      const stills = [...player.querySelectorAll<HTMLImageElement>('[data-player-still]')]
      const scrubber = player.querySelector<HTMLElement>('[data-player-scrubber]')
      const fill = player.querySelector<HTMLElement>('[data-player-fill]')
      const thumb = player.querySelector<HTMLElement>('[data-player-thumb]')
      const tooltip = player.querySelector<HTMLElement>('[data-scrub-tooltip]')
      const tipTime = player.querySelector<HTMLElement>('[data-scrub-time]')
      const tipChap = player.querySelector<HTMLElement>('[data-scrub-chap]')
      const timeLabel = player.querySelector<HTMLElement>('[data-player-time]')
      const chapName = player.querySelector<HTMLElement>('[data-player-chapter-name]')
      const chapBtns = [...player.querySelectorAll<HTMLButtonElement>('[data-jump-chapter]')]
      const chapDrawer = player.querySelector<HTMLElement>('[data-chap-drawer]')
      const chapDrawerToggle = player.querySelector<HTMLButtonElement>('[data-chap-drawer-toggle]')
      const chapDrawerClose = player.querySelector<HTMLButtonElement>('[data-chap-drawer-close]')
      const setChapDrawer = (open: boolean) => {
        chapDrawer?.classList.toggle('is-open', open)
        chapDrawer?.setAttribute('aria-hidden', open ? 'false' : 'true')
        chapDrawerToggle?.classList.toggle('is-on', open)
        chapDrawerToggle?.setAttribute('aria-expanded', open ? 'true' : 'false')
      }
      chapDrawerToggle?.addEventListener('click', () => setChapDrawer(!chapDrawer?.classList.contains('is-open')))
      chapDrawerClose?.addEventListener('click', () => setChapDrawer(false))
      const toggleBtn = player.querySelector<HTMLButtonElement>('[data-player-toggle]')
      const skipBtn = player.querySelector<HTMLButtonElement>('[data-skip-intro]')
      const dmLayer = player.querySelector<HTMLElement>('[data-danmaku-layer]')
      const dmToggle = player.querySelector<HTMLButtonElement>('[data-danmaku-toggle]')
      const speedToggle = player.querySelector<HTMLButtonElement>('[data-speed-toggle]')
      const subToggle = player.querySelector<HTMLButtonElement>('[data-sub-toggle]')
      const subBox = player.querySelector<HTMLElement>('[data-player-subs]')
      const subZh = player.querySelector<HTMLElement>('[data-sub-zh]')
      const subEn = player.querySelector<HTMLElement>('[data-sub-en]')

      const totalSec = 520
      const speeds = [1, 1.25, 1.5, 2]
      const sceneColors: [string, string][] = [
        ['#ff922e', '#073e48'],
        ['#38a89d', '#11222e'],
        ['#6382e8', '#151c33'],
        ['#d46353', '#23171b'],
      ]

      let pct = 10
      let playing = !reducedMotion
      let inView = false
      let speedIdx = 0
      let subModeIdx = 0
      let danmakuOn = true
      let scrubbing = false
      let lastTs = 0
      let dmCooldown = 0
      let dmSeq = 0

      const chapterAt = (p: number) => {
        const idx = data.chapters.findIndex(c => p >= c.start && p < c.end)
        return idx === -1 ? data.chapters.length - 1 : idx
      }

      function spawnDanmaku() {
        if (!dmLayer || !danmakuOn || reducedMotion || !inView || !playing) return
        const el = document.createElement('span')
        el.className = 'dm-item'
        el.textContent = data.danmakuLines[dmSeq++ % data.danmakuLines.length]
        el.style.top = `${10 + (dmSeq % 3) * 28}%`
        dmLayer.appendChild(el)
        const dist = dmLayer.clientWidth + el.clientWidth + 40
        const anim = el.animate(
          [{ transform: 'translateX(0)' }, { transform: `translateX(-${dist}px)` }],
          { duration: 6800 / speeds[speedIdx], easing: 'linear' },
        )
        anim.onfinish = () => el.remove()
      }

      function renderPlayer(hoverPct?: number) {
        const curPct = clamp(pct, 0, 100)
        const sec = (curPct / 100) * totalSec
        if (fill) fill.style.width = `${curPct}%`
        if (thumb) thumb.style.left = `${curPct}%`
        if (timeLabel) timeLabel.textContent = `${fmtTime(sec)} / ${fmtTime(totalSec)}`
        scrubber?.setAttribute('aria-valuenow', String(Math.round(curPct)))

        const cIdx = chapterAt(curPct)
        if (chapName) chapName.textContent = data.chapters[cIdx].label
        chapBtns.forEach(b => b.classList.toggle('is-active', Number(b.dataset.jumpChapter) === cIdx))

        if (frame) {
          const [a, b] = sceneColors[cIdx]
          frame.style.setProperty('--scene-a', a)
          frame.style.setProperty('--scene-b', b)
        }
        stills.forEach((img, i) => img.classList.toggle('is-active', i === cIdx))
        skipBtn?.classList.toggle('is-visible', curPct >= 2 && curPct < 18)

        const sub = data.subtitles.find(s => curPct >= s.start && curPct < s.end) ?? data.subtitles[data.subtitles.length - 1]
        if (subZh && subZh.textContent !== sub.zh) subZh.textContent = sub.zh
        if (subEn && subEn.textContent !== sub.en) subEn.textContent = sub.en

        const tipP = clamp(hoverPct ?? curPct, 4, 96)
        if (tooltip) tooltip.style.left = `${tipP}%`
        if (tipTime) tipTime.textContent = fmtTime((tipP / 100) * totalSec)
        if (tipChap) tipChap.textContent = data.chapters[chapterAt(tipP)].label
      }

      function setPaused(paused: boolean) {
        playing = !paused
        player?.classList.toggle('is-paused', paused)
      }

      toggleBtn?.addEventListener('click', () => setPaused(playing))
      skipBtn?.addEventListener('click', () => { pct = 19; renderPlayer() })
      chapBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          const idx = Number(btn.dataset.jumpChapter || 0)
          if (data.chapters[idx]) { pct = data.chapters[idx].start + 1; renderPlayer() }
        })
      })
      dmToggle?.addEventListener('click', () => {
        danmakuOn = !danmakuOn
        dmToggle.classList.toggle('is-on', danmakuOn)
        dmToggle.setAttribute('aria-pressed', danmakuOn ? 'true' : 'false')
        dmLayer?.classList.toggle('is-off', !danmakuOn)
      })
      speedToggle?.addEventListener('click', () => {
        speedIdx = (speedIdx + 1) % speeds.length
        speedToggle.textContent = `${speeds[speedIdx]}×`
      })
      subToggle?.addEventListener('click', () => {
        subModeIdx = (subModeIdx + 1) % data.subtitleModes.length
        subToggle.textContent = data.subtitleModes[subModeIdx]
        subToggle.classList.toggle('is-on', subModeIdx !== 2)
        subBox?.classList.toggle('is-zh-only', subModeIdx === 1)
        subBox?.classList.toggle('is-off', subModeIdx === 2)
      })

      const pctFromClientX = (clientX: number) => {
        if (!scrubber) return pct
        const rect = scrubber.getBoundingClientRect()
        return clamp(((clientX - rect.left) / Math.max(1, rect.width)) * 100, 0, 100)
      }
      scrubber?.addEventListener('pointerdown', e => {
        scrubbing = true
        scrubber.classList.add('is-scrubbing')
        scrubber.setPointerCapture(e.pointerId)
        pct = pctFromClientX(e.clientX)
        renderPlayer(pct)
      })
      scrubber?.addEventListener('pointermove', e => {
        const hover = pctFromClientX(e.clientX)
        if (scrubbing) { pct = hover; renderPlayer(pct) }
        else renderPlayer(hover)
      })
      const endScrub = () => {
        if (!scrubbing) return
        scrubbing = false
        scrubber?.classList.remove('is-scrubbing')
      }
      scrubber?.addEventListener('pointerup', endScrub)
      scrubber?.addEventListener('pointercancel', endScrub)
      scrubber?.addEventListener('keydown', e => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault()
          pct = clamp(pct + (e.key === 'ArrowRight' ? 4 : -4), 0, 100)
          renderPlayer()
        }
      })

      const io = new IntersectionObserver(entries => {
        inView = entries[0]?.isIntersecting ?? false
        lastTs = 0
      }, { threshold: 0.15 })
      io.observe(player)

      function tickPlayer(ts: number) {
        if (inView && playing && !scrubbing && !document.hidden) {
          if (lastTs) {
            const dt = Math.min(0.1, (ts - lastTs) / 1000)
            pct += dt * 1.45 * speeds[speedIdx]
            if (pct >= 100) pct = 0
            dmCooldown -= dt
            if (dmCooldown <= 0) { spawnDanmaku(); dmCooldown = 2.4 }
            renderPlayer()
          }
          lastTs = ts
        } else {
          lastTs = 0
        }
        requestAnimationFrame(tickPlayer)
      }

      if (reducedMotion) { pct = 24; setPaused(true) }
      renderPlayer()
      requestAnimationFrame(tickPlayer)
    }
  }

  /* =========================================================
     3B. 音乐逐字歌词
     ========================================================= */
  {
    const musicWin = document.querySelector<HTMLElement>('[data-music-player]')
    if (musicWin) {
      const viewport = musicWin.querySelector<HTMLElement>('[data-lyrics-viewport]')
      const track = musicWin.querySelector<HTMLElement>('[data-lyrics-track]')
      const pill = musicWin.querySelector<HTMLElement>('[data-lyrics-pill]')
      const lineBtns = [...musicWin.querySelectorAll<HTMLButtonElement>('[data-lyric-line]')]
      const tabs = [...musicWin.querySelectorAll<HTMLButtonElement>('[data-music-tab]')]
      const panes = [...musicWin.querySelectorAll<HTMLElement>('[data-music-pane]')]
      const transBtn = musicWin.querySelector<HTMLButtonElement>('[data-music-trans]')
      const favBtn = musicWin.querySelector<HTMLButtonElement>('[data-track-fav]')
      const playBtn = musicWin.querySelector<HTMLButtonElement>('[data-music-toggle]')
      const prevBtn = musicWin.querySelector<HTMLButtonElement>('[data-music-prev]')
      const nextBtn = musicWin.querySelector<HTMLButtonElement>('[data-music-next]')
      const scrub = musicWin.querySelector<HTMLElement>('[data-music-scrub]')
      const fill = musicWin.querySelector<HTMLElement>('[data-music-fill]')
      const dot = musicWin.querySelector<HTMLElement>('[data-music-dot]')
      const curEl = musicWin.querySelector<HTMLElement>('[data-music-cur]')

      const loopDur = data.lyrics[data.lyrics.length - 1].end
      const wordNodes = data.lyrics.map((line, li) =>
        line.words.map((_, wi) => musicWin.querySelector<HTMLElement>(`[data-word="${li}-${wi}"]`)),
      )

      let timeSec = 6.2
      let playing = !reducedMotion
      let inView = false
      let activeLine = -1
      let lastTs = 0
      let scrubbing = false

      function positionPill(lineIdx: number) {
        const btn = lineBtns[lineIdx]
        if (!btn || !pill || !track || !viewport) return
        pill.style.transform = `translateY(${btn.offsetTop}px)`
        pill.style.height = `${btn.offsetHeight}px`
        const targetY = btn.offsetTop + btn.offsetHeight / 2 - viewport.clientHeight / 2
        const maxShift = Math.max(0, track.scrollHeight - viewport.clientHeight)
        track.style.transform = `translateY(${-clamp(targetY, 0, maxShift)}px)`
      }

      function renderLyrics() {
        const t = ((timeSec % loopDur) + loopDur) % loopDur
        const pct = (t / loopDur) * 100
        if (fill) fill.style.width = `${pct}%`
        if (dot) dot.style.left = `${pct}%`
        if (curEl) curEl.textContent = `0:${String(Math.floor(t)).padStart(2, '0')}`
        scrub?.setAttribute('aria-valuenow', String(Math.round(pct)))

        let lineIdx = data.lyrics.findIndex(l => t >= l.start && t < l.end)
        if (lineIdx === -1) lineIdx = data.lyrics.length - 1

        if (lineIdx !== activeLine) {
          activeLine = lineIdx
          lineBtns.forEach((b, i) => {
            b.classList.toggle('is-active', i === lineIdx)
            b.classList.toggle('is-past', i < lineIdx)
          })
          positionPill(lineIdx)
        }

        const curWords = data.lyrics[lineIdx].words
        curWords.forEach((w, wi) => {
          const el = wordNodes[lineIdx][wi]
          if (!el) return
          const wp = clamp((t - w.start) / Math.max(0.12, w.end - w.start), 0, 1)
          el.style.setProperty('--p', `${Math.round(wp * 100)}%`)
        })
        for (let i = lineIdx + 1; i < data.lyrics.length; i++) {
          for (const el of wordNodes[i]) el?.style.setProperty('--p', '0%')
        }
      }

      lineBtns.forEach((btn, idx) => {
        btn.addEventListener('click', () => { timeSec = data.lyrics[idx].start + 0.2; renderLyrics() })
      })
      tabs.forEach(tab => {
        tab.addEventListener('click', () => {
          const target = tab.dataset.musicTab
          tabs.forEach(t => {
            const on = t === tab
            t.classList.toggle('is-active', on)
            t.setAttribute('aria-selected', on ? 'true' : 'false')
          })
          panes.forEach(p => { p.hidden = p.dataset.musicPane !== target })
          if (target === 'lyrics' && activeLine >= 0) requestAnimationFrame(() => positionPill(activeLine))
        })
      })
      transBtn?.addEventListener('click', () => {
        const on = !musicWin.classList.contains('no-trans')
        musicWin.classList.toggle('no-trans', on)
        transBtn.classList.toggle('is-active', !on)
        transBtn.setAttribute('aria-pressed', !on ? 'true' : 'false')
        setTimeout(() => { if (activeLine >= 0) positionPill(activeLine) }, 220)
      })
      favBtn?.addEventListener('click', () => {
        const liked = favBtn.classList.toggle('is-liked')
        favBtn.setAttribute('aria-pressed', liked ? 'true' : 'false')
      })
      playBtn?.addEventListener('click', () => {
        playing = !playing
        musicWin.classList.toggle('is-paused', !playing)
      })
      prevBtn?.addEventListener('click', () => {
        const prev = (activeLine - 1 + data.lyrics.length) % data.lyrics.length
        timeSec = data.lyrics[prev].start + 0.15
        renderLyrics()
      })
      nextBtn?.addEventListener('click', () => {
        const next = (activeLine + 1) % data.lyrics.length
        timeSec = data.lyrics[next].start + 0.15
        renderLyrics()
      })

      const seekMusic = (clientX: number) => {
        const bar = musicWin.querySelector<HTMLElement>('.music-bar')
        if (!bar) return
        const rect = bar.getBoundingClientRect()
        const ratio = clamp((clientX - rect.left) / Math.max(1, rect.width), 0, 1)
        timeSec = ratio * loopDur
        renderLyrics()
      }
      scrub?.addEventListener('pointerdown', e => { scrubbing = true; scrub.setPointerCapture(e.pointerId); seekMusic(e.clientX) })
      scrub?.addEventListener('pointermove', e => { if (scrubbing) seekMusic(e.clientX) })
      scrub?.addEventListener('pointerup', () => { scrubbing = false })
      scrub?.addEventListener('pointercancel', () => { scrubbing = false })

      const io = new IntersectionObserver(entries => {
        inView = entries[0]?.isIntersecting ?? false
        lastTs = 0
      }, { threshold: 0.15 })
      io.observe(musicWin)

      function tickLyrics(ts: number) {
        if (inView && playing && !scrubbing && !document.hidden) {
          if (lastTs) {
            const dt = Math.min(0.1, (ts - lastTs) / 1000)
            timeSec += dt
            renderLyrics()
          }
          lastTs = ts
        } else {
          lastTs = 0
        }
        requestAnimationFrame(tickLyrics)
      }

      if (reducedMotion) musicWin.classList.add('is-paused')
      renderLyrics()
      addEventListener('resize', () => { if (activeLine >= 0) positionPill(activeLine) })
      requestAnimationFrame(tickLyrics)
    }
  }

  /* =========================================================
     4. 智能片单（清晰位移 FLIP，不缩放文字）
     ========================================================= */
  {
    const smartRoot = document.querySelector<HTMLElement>('[data-smart-demo]')
    if (smartRoot) {
      const grid = smartRoot.querySelector<HTMLElement>('[data-smart-grid]')
      const cards = [...smartRoot.querySelectorAll<HTMLElement>('[data-smart-card]')]
      const genreBtns = [...smartRoot.querySelectorAll<HTMLButtonElement>('[data-smart-genre]')]
      const yearBtns = [...smartRoot.querySelectorAll<HTMLButtonElement>('[data-smart-year]')]
      const excludeBtn = smartRoot.querySelector<HTMLButtonElement>('[data-smart-exclude]')
      const sortBtns = [...smartRoot.querySelectorAll<HTMLButtonElement>('[data-smart-sort]')]
      const countEl = smartRoot.querySelector<HTMLElement>('[data-smart-count]')
      const summaryEl = smartRoot.querySelector<HTMLElement>('[data-smart-summary]')

      let genre = 'all'
      let yearRange = 'all'
      let excludeHorror = true
      let sortDir: 'desc' | 'asc' = 'desc'

      function applySmartFilter() {
        if (!grid) return
        flipTranslateOnly(cards, () => {
          let visibleCount = 0
          const ordered = [...cards].sort((a, b) => {
            const diff = Number(b.dataset.year) - Number(a.dataset.year)
            return sortDir === 'desc' ? diff : -diff
          })
          for (const card of ordered) {
            const genres = (card.dataset.genres || '').split(',')
            const yr = Number(card.dataset.year)
            const matchGenre = genre === 'all' || genres.includes(genre)
            const matchYear = yearRange === 'all' || (yearRange === 'recent' ? yr >= 2022 : yr <= 2021)
            const matchExcl = !excludeHorror || !genres.includes('惊悚')
            const show = matchGenre && matchYear && matchExcl
            card.classList.toggle('is-filtered-out', !show)
            if (show) visibleCount++
            grid.appendChild(card)
          }
          if (countEl) {
            countEl.textContent = String(visibleCount)
            countEl.classList.remove('is-pop')
            void countEl.offsetWidth
            countEl.classList.add('is-pop')
            setTimeout(() => countEl.classList.remove('is-pop'), 220)
          }
          if (summaryEl) {
            const gLabel = genreBtns.find(b => b.dataset.smartGenre === genre)?.textContent || ''
            const yLabel = yearBtns.find(b => b.dataset.smartYear === yearRange)?.textContent || ''
            summaryEl.textContent = `${gLabel} · ${yLabel}${excludeHorror ? ' · 已排除惊悚' : ''}`
          }
        }, 340)
      }

      genreBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          genre = btn.dataset.smartGenre || 'all'
          genreBtns.forEach(b => { b.classList.toggle('is-active', b === btn); b.setAttribute('aria-pressed', b === btn ? 'true' : 'false') })
          applySmartFilter()
        })
      })
      yearBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          yearRange = btn.dataset.smartYear || 'all'
          yearBtns.forEach(b => { b.classList.toggle('is-active', b === btn); b.setAttribute('aria-pressed', b === btn ? 'true' : 'false') })
          applySmartFilter()
        })
      })
      excludeBtn?.addEventListener('click', () => {
        excludeHorror = !excludeHorror
        excludeBtn.classList.toggle('is-active', excludeHorror)
        excludeBtn.setAttribute('aria-pressed', excludeHorror ? 'true' : 'false')
        applySmartFilter()
      })
      sortBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          sortDir = btn.dataset.smartSort === 'asc' ? 'asc' : 'desc'
          sortBtns.forEach(b => { b.classList.toggle('is-active', b === btn); b.setAttribute('aria-pressed', b === btn ? 'true' : 'false') })
          applySmartFilter()
        })
      })
    }
  }

  /* =========================================================
     5. 收听统计与插件管理
     ========================================================= */
  {
    const statsRoot = document.querySelector<HTMLElement>('[data-stats-demo]')
    if (statsRoot) {
      const seg = statsRoot.querySelector<HTMLElement>('[data-stats-seg]')
      const modeBtns = [...statsRoot.querySelectorAll<HTMLButtonElement>('[data-stats-mode]')]
      const hoursEl = statsRoot.querySelector<HTMLElement>('[data-stats-hours]')
      const minsEl = statsRoot.querySelector<HTMLElement>('[data-stats-mins]')
      const songsEl = statsRoot.querySelector<HTMLElement>('[data-stats-songs]')
      const artistsEl = statsRoot.querySelector<HTMLElement>('[data-stats-artists]')
      const daysEl = statsRoot.querySelector<HTMLElement>('[data-stats-days]')
      const periodEl = statsRoot.querySelector<HTMLElement>('[data-stats-period]')
      const summaryEl = statsRoot.querySelector<HTMLElement>('[data-stats-summary]')
      const topPlaysEl = statsRoot.querySelector<HTMLElement>('[data-stats-top-plays]')
      const barsWrap = statsRoot.querySelector<HTMLElement>('[data-stats-bars]')
      const barCols = [...statsRoot.querySelectorAll<HTMLButtonElement>('[data-bar-idx]')]
      const readoutEl = statsRoot.querySelector<HTMLElement>('[data-chart-readout]')

      let curMode: 'month' | 'year' = 'month'

      function tweenNum(el: HTMLElement | null, toVal: number) {
        if (!el) return
        const fromVal = Number(el.textContent) || 0
        if (reducedMotion || fromVal === toVal) { el.textContent = String(toVal); return }
        const start = performance.now()
        const step = (now: number) => {
          const p = clamp((now - start) / 360, 0, 1)
          el.textContent = String(Math.round(fromVal + (toVal - fromVal) * (1 - Math.pow(1 - p, 3))))
          if (p < 1) requestAnimationFrame(step)
        }
        requestAnimationFrame(step)
      }

      function switchStats(mode: 'month' | 'year') {
        curMode = mode
        const s = data.stats[mode]
        if (seg) seg.dataset.idx = mode === 'month' ? '0' : '1'
        modeBtns.forEach(b => {
          const on = b.dataset.statsMode === mode
          b.classList.toggle('is-active', on)
          b.setAttribute('aria-selected', on ? 'true' : 'false')
        })
        tweenNum(hoursEl, s.hours)
        tweenNum(minsEl, s.minutes)
        tweenNum(songsEl, s.songs)
        tweenNum(artistsEl, s.artists)
        tweenNum(daysEl, s.days)
        if (periodEl) periodEl.textContent = s.period
        if (summaryEl) summaryEl.textContent = s.summary
        if (topPlaysEl) topPlaysEl.textContent = `晚班站台 · ${s.topPlays} 次`
        barCols.forEach((col, i) => {
          const val = s.bars[i] ?? 10
          const fill = col.querySelector<HTMLElement>('.bar-fill')
          if (fill) fill.style.setProperty('--h', String(Math.max(val, 4) / 100))
          col.setAttribute('aria-label', `${s.labels[i]} ${val} 分钟`)
        })
      }

      modeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          const m = btn.dataset.statsMode === 'year' ? 'year' : 'month'
          if (m !== curMode) switchStats(m)
        })
      })

      const focusBar = (idx: number | null) => {
        if (!barsWrap) return
        barsWrap.classList.toggle('has-focus', idx !== null)
        barCols.forEach((c, i) => c.classList.toggle('is-hot', i === idx))
        if (readoutEl) {
          if (idx === null) readoutEl.textContent = '悬停或点按柱条查看单日时长'
          else { const s = data.stats[curMode]; readoutEl.textContent = `${s.labels[idx]} · ${s.bars[idx]} 分钟` }
        }
      }
      barCols.forEach((col, i) => {
        col.addEventListener('mouseenter', () => focusBar(i))
        col.addEventListener('focus', () => focusBar(i))
        col.addEventListener('click', () => focusBar(i))
      })
      barsWrap?.addEventListener('mouseleave', () => focusBar(null))
    }

    const pluginsRoot = document.querySelector<HTMLElement>('[data-plugins-demo]')
    if (pluginsRoot) {
      const catBtns = [...pluginsRoot.querySelectorAll<HTMLButtonElement>('[data-plugin-cat]')]
      const rows = [...pluginsRoot.querySelectorAll<HTMLElement>('[data-plugin-row]')]
      const switches = [...pluginsRoot.querySelectorAll<HTMLButtonElement>('[data-plugin-switch]')]
      const counter = pluginsRoot.querySelector<HTMLElement>('[data-plugin-counter]')

      const updateCount = () => {
        const on = switches.filter(s => s.classList.contains('is-on')).length
        if (counter) counter.textContent = `已启用 ${on} / ${switches.length}`
      }
      switches.forEach(sw => {
        sw.addEventListener('click', () => {
          const on = sw.classList.toggle('is-on')
          sw.setAttribute('aria-checked', on ? 'true' : 'false')
          updateCount()
        })
      })
      catBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          const cat = btn.dataset.pluginCat || 'all'
          catBtns.forEach(b => { b.classList.toggle('is-active', b === btn); b.setAttribute('aria-selected', b === btn ? 'true' : 'false') })
          rows.forEach(r => r.classList.toggle('is-hidden', cat !== 'all' && r.dataset.cat !== cat))
        })
      })
    }
  }

  /* =========================================================
     6. 跨端续播接力
     ========================================================= */
  {
    const handoffRoot = document.querySelector<HTMLElement>('[data-handoff-demo]')
    if (handoffRoot) {
      const triggerBtn = handoffRoot.querySelector<HTMLButtonElement>('[data-handoff-btn]')
      const triggerText = handoffRoot.querySelector<HTMLElement>('[data-handoff-btn-text]')
      const modeBtns = [...handoffRoot.querySelectorAll<HTMLButtonElement>('[data-handoff-mode-btn]')]
      const pulse = handoffRoot.querySelector<HTMLElement>('[data-sync-pulse]')
      const deskState = handoffRoot.querySelector<HTMLElement>('[data-desk-state]')
      const phoneState = handoffRoot.querySelector<HTMLElement>('[data-phone-state]')
      const deskTitle = handoffRoot.querySelector<HTMLElement>('[data-handoff-title]')
      const deskSub = handoffRoot.querySelector<HTMLElement>('[data-handoff-sub]')
      const phoneTitle = handoffRoot.querySelector<HTMLElement>('[data-phone-title]')
      const deskTime = handoffRoot.querySelector<HTMLElement>('[data-handoff-time]')
      const phoneTime = handoffRoot.querySelector<HTMLElement>('[data-phone-time]')
      const deskBar = handoffRoot.querySelector<HTMLElement>('[data-desk-bar]')
      const phoneBar = handoffRoot.querySelector<HTMLElement>('[data-phone-bar]')
      const phonePlayLabel = handoffRoot.querySelector<HTMLElement>('[data-phone-play-label]')

      let activeDevice: 'desk' | 'phone' = 'desk'
      let mode: 'video' | 'music' = 'video'
      let progressSec = 2294
      let inView = false
      let lastTs = 0

      function renderHandoff() {
        handoffRoot!.dataset.activeDevice = activeDevice
        const isVideo = mode === 'video'
        const total = isVideo ? 6720 : 218
        const ratio = clamp((progressSec / total) * 100, 6, 95)
        const formatted = fmtTime(progressSec)

        if (deskTime) deskTime.textContent = formatted
        if (phoneTime) phoneTime.textContent = formatted
        if (deskBar) deskBar.style.width = `${ratio}%`
        if (phoneBar) phoneBar.style.width = `${ratio}%`

        if (deskState) deskState.textContent = activeDevice === 'desk' ? '正在播放' : '已暂停同步'
        if (phoneState) phoneState.textContent = activeDevice === 'phone' ? '正在接力播放' : '已待命'
        if (phonePlayLabel) phonePlayLabel.textContent = activeDevice === 'phone' ? '正在播放' : '继续播放'
        if (triggerText) triggerText.textContent = activeDevice === 'desk' ? data.handoff.toPhone : data.handoff.toDesk
      }

      triggerBtn?.addEventListener('click', () => {
        activeDevice = activeDevice === 'desk' ? 'phone' : 'desk'
        if (pulse && !reducedMotion) {
          pulse.classList.remove('go-right', 'go-left')
          void pulse.offsetWidth
          pulse.classList.add(activeDevice === 'phone' ? 'go-right' : 'go-left')
        }
        renderHandoff()
      })

      modeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
          mode = btn.dataset.handoffModeBtn === 'music' ? 'music' : 'video'
          handoffRoot.dataset.handoffMode = mode
          modeBtns.forEach(b => { b.classList.toggle('is-active', b === btn); b.setAttribute('aria-pressed', b === btn ? 'true' : 'false') })
          if (mode === 'video') {
            progressSec = 2294
            if (deskTitle) deskTitle.textContent = data.heroFilms[0].title
            if (phoneTitle) phoneTitle.textContent = data.heroFilms[0].title
            if (deskSub) deskSub.textContent = '4K 原画 · 第 2 章'
          } else {
            progressSec = 84
            if (deskTitle) deskTitle.textContent = '汽水等夜车'
            if (phoneTitle) phoneTitle.textContent = '汽水等夜车'
            if (deskSub) deskSub.textContent = '晚班站台 · FLAC 无损'
          }
          renderHandoff()
        })
      })

      const io = new IntersectionObserver(entries => {
        inView = entries[0]?.isIntersecting ?? false
        lastTs = 0
      }, { threshold: 0.15 })
      io.observe(handoffRoot)

      function tickHandoff(ts: number) {
        if (inView && !reducedMotion && !document.hidden) {
          if (lastTs) { progressSec += Math.min(0.1, (ts - lastTs) / 1000); renderHandoff() }
          lastTs = ts
        } else {
          lastTs = 0
        }
        requestAnimationFrame(tickHandoff)
      }

      renderHandoff()
      requestAnimationFrame(tickHandoff)
    }
  }

  /* =========================================================
     7. 复制命令原地反馈
     ========================================================= */
  document.querySelectorAll<HTMLButtonElement>('[data-copy-cmd]').forEach(btn => {
    const label = btn.querySelector<HTMLElement>('.copy-label')
    btn.addEventListener('click', async () => {
      const code = btn.previousElementSibling?.textContent?.trim() || ''
      try {
        await navigator.clipboard.writeText(code)
        btn.classList.add('is-copied')
        if (label) label.textContent = '✓ 已复制'
        setTimeout(() => {
          btn.classList.remove('is-copied')
          if (label) label.textContent = '复制'
        }, 1600)
      } catch {}
    })
  })
}
