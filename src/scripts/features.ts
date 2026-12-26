/**
 * FYMS 五个功能页交互脚本（零外部依赖，轻量模块化）
 */

/* 1. 影视：多版本选择 */
{
  const root = document.querySelector<HTMLElement>('[data-version-demo]')
  if (root) {
    const versions = [
      {
        codec: 'HEVC Main 10 · HDR10',
        bitrate: '32.1 Mbps · 原画直出',
        audio: 'TrueHD 7.1 Atmos / 简体中字',
        file: '/mnt/movies/盐湖校音日 (2025)/Salt.Lake.Tuning.Day.2160p.REMUX.mkv',
      },
      {
        codec: 'H.264 High · 8-bit SDR',
        bitrate: '8.6 Mbps · 原画直出',
        audio: 'DDP 5.1 / 简体与英文字幕',
        file: '/mnt/movies/盐湖校音日 (2025)/Salt.Lake.Tuning.Day.1080p.WEB-DL.mkv',
      },
      {
        codec: 'HEVC Main · 1080p',
        bitrate: '3.2 Mbps · 移动网络友好',
        audio: 'AAC 5.1 / 内封双语字幕',
        file: '/mnt/movies/盐湖校音日 (2025)/Salt.Lake.Tuning.Day.1080p.Mini.mkv',
      },
    ]
    const btns = [...root.querySelectorAll<HTMLButtonElement>('[data-ver-pick]')]
    const set = (sel: string, val: string) => { const el = root.querySelector<HTMLElement>(sel); if (el) el.textContent = val }
    btns.forEach((btn, idx) => {
      btn.addEventListener('click', () => {
        const v = versions[idx]
        if (!v) return
        btns.forEach(b => { b.classList.toggle('is-active', b === btn); b.setAttribute('aria-selected', b === btn ? 'true' : 'false') })
        set('[data-v-codec]', v.codec)
        set('[data-v-bitrate]', v.bitrate)
        set('[data-v-audio]', v.audio)
        set('[data-v-file]', v.file)
      })
    })
  }
}

/* 2. 影视：字幕时间轴校准 */
{
  const root = document.querySelector<HTMLElement>('[data-subcal-demo]')
  if (root) {
    const range = root.querySelector<HTMLInputElement>('[data-sub-range]')
    const marker = root.querySelector<HTMLElement>('[data-sub-marker]')
    const status = root.querySelector<HTMLElement>('[data-sub-status]')
    const cues = [1100.4, 1104.2, 1108.8]
    const fmt = (sec: number) => {
      const m = Math.floor(sec / 60)
      const s = (sec % 60).toFixed(1).padStart(4, '0')
      return `00:${String(m).padStart(2, '0')}:${s}`
    }
    let offset = 0
    const render = () => {
      offset = Math.max(-2, Math.min(2, Math.round(offset * 10) / 10))
      if (range) range.value = String(offset)
      if (marker) marker.style.left = `${((offset + 2) / 4) * 100}%`
      if (status) status.textContent = offset === 0 ? '已对齐（0.0 s）' : `${offset > 0 ? '延后' : '提前'} ${Math.abs(offset).toFixed(1)} s`
      cues.forEach((base, i) => {
        const el = root.querySelector<HTMLElement>(`[data-cue-t="${i}"]`)
        if (el) el.textContent = fmt(base + offset)
      })
    }
    range?.addEventListener('input', () => { offset = Number(range.value); render() })
    root.querySelectorAll<HTMLButtonElement>('[data-sub-delta]').forEach(btn => {
      btn.addEventListener('click', () => { offset += Number(btn.dataset.subDelta || 0); render() })
    })
    root.querySelector<HTMLButtonElement>('[data-sub-reset]')?.addEventListener('click', () => { offset = 0; render() })
    render()
  }
}

/* 3. 影视：6 章章节缩略图切换 */
{
  const root = document.querySelector<HTMLElement>('[data-chapter-demo]')
  if (root) {
    const imgs = [...root.querySelectorAll<HTMLImageElement>('[data-ch-img]')]
    const btns = [...root.querySelectorAll<HTMLButtonElement>('[data-ch-pick]')]
    const numEl = root.querySelector<HTMLElement>('[data-ch-num]')
    const titleEl = root.querySelector<HTMLElement>('[data-ch-title]')
    const timeEl = root.querySelector<HTMLElement>('[data-ch-time]')
    btns.forEach((btn, idx) => {
      btn.addEventListener('click', () => {
        btns.forEach(b => { b.classList.toggle('is-active', b === btn); b.setAttribute('aria-selected', b === btn ? 'true' : 'false') })
        imgs.forEach((img, i) => img.classList.toggle('is-active', i === idx))
        const heading = btn.querySelector('strong')?.textContent || ''
        const [num, title] = heading.split(' · ')
        if (numEl) numEl.textContent = `第 ${num} 章`
        if (titleEl) titleEl.textContent = title || heading
        if (timeEl) timeEl.textContent = btn.querySelector('.chap-meta span')?.textContent || ''
      })
    })
  }
}

/* 4. 音乐：专辑音质与 CUE 分轨切换 */
{
  const root = document.querySelector<HTMLElement>('[data-mlib-demo]')
  if (root) {
    const data = [
      { title: '汽水等夜车', sub: '晚班站台 · 2025', fmt: 'FLAC · 24bit / 96kHz', cue: '独立音轨', tracks: [['01', '汽水等夜车', '03:38'], ['02', '末班站台的霓虹', '04:05'], ['03', '雨刷与车窗', '03:51'], ['04', '清晨第一班车', '04:22']] },
      { title: '麦坡上的回邮', sub: '北岭民谣 · 2024', fmt: 'APE · 16bit / 44.1kHz', cue: 'CUE 自动分轨', tracks: [['01', '麦坡上的回邮', '04:12'], ['02', '谷仓木门', '03:44'], ['03', '十月收割机', '04:31'], ['04', '晚风邮戳', '03:58']] },
      { title: '铜管慢半拍', sub: '旧港三重奏 · 2025', fmt: 'FLAC · 24bit / 48kHz', cue: '独立音轨', tracks: [['01', '铜管慢半拍', '03:54'], ['02', '码头地下室', '05:10'], ['03', '低音提琴独白', '04:18'], ['04', '零点散场', '03:49']] },
      { title: '蓝脉冲海沟', sub: '深海合成器 · 2026', fmt: 'DSD64 · 2.8MHz', cue: 'DSF 原码', tracks: [['01', '蓝脉冲海沟', '04:26'], ['02', '水下中继站', '05:02'], ['03', '声呐回波', '03:47'], ['04', '上浮减压', '04:55']] },
      { title: '风过弦杉', sub: '弦杉四重奏 · 2023', fmt: 'WAV · 24bit / 96kHz', cue: 'CUE 自动分轨', tracks: [['01', '第一乐章：杉林晨雾', '05:18'], ['02', '第二乐章：木桥缓板', '04:40'], ['03', '第三乐章：骤雨急板', '03:36'], ['04', '第四乐章：放晴', '06:02']] },
      { title: '荷塘调弦人', sub: '清池器乐团 · 2024', fmt: 'FLAC · 24bit / 88.2kHz', cue: '独立音轨', tracks: [['01', '荷塘调弦人', '04:15'], ['02', '雨打残叶', '03:52'], ['03', '竹笛小令', '03:29'], ['04', '夜泊石桥', '04:48']] },
    ]
    const btns = [...root.querySelectorAll<HTMLButtonElement>('[data-mlib-pick]')]
    const list = root.querySelector<HTMLElement>('[data-mlib-tracks]')
    const set = (sel: string, val: string) => { const el = root.querySelector<HTMLElement>(sel); if (el) el.textContent = val }
    btns.forEach((btn, idx) => {
      btn.addEventListener('click', () => {
        const item = data[idx]
        if (!item) return
        btns.forEach(b => { b.classList.toggle('is-active', b === btn); b.setAttribute('aria-selected', b === btn ? 'true' : 'false') })
        set('[data-mlib-title]', item.title)
        set('[data-mlib-sub]', item.sub)
        set('[data-mlib-fmt]', item.fmt)
        set('[data-mlib-cue]', item.cue)
        if (list) list.innerHTML = item.tracks.map(([n, t, d]) => `<li><span>${n}</span><strong>${t}</strong><em>${d}</em></li>`).join('')
      })
    })
  }
}

/* 5. 音乐：规则歌单与网络电台 */
{
  const root = document.querySelector<HTMLElement>('[data-mrule-demo]')
  if (root) {
    const pills = [...root.querySelectorAll<HTMLButtonElement>('[data-mrule]')]
    const rows = [...root.querySelectorAll<HTMLElement>('.mrule-row')]
    const countEl = root.querySelector<HTMLElement>('[data-mrule-count]')
    pills.forEach(pill => {
      pill.addEventListener('click', () => {
        const key = pill.dataset.mrule || 'all'
        pills.forEach(p => { p.classList.toggle('is-active', p === pill); p.setAttribute('aria-pressed', p === pill ? 'true' : 'false') })
        let n = 0
        rows.forEach(r => {
          const ok = key === 'all' || (r.dataset.tags || '').split(',').includes(key)
          r.classList.toggle('is-hidden', !ok)
          if (ok) n++
        })
        if (countEl) countEl.textContent = `已匹配 ${n} 首`
      })
    })
  }

  const radio = document.querySelector<HTMLElement>('[data-radio-demo]')
  if (radio) {
    const stations = [
      { name: '正在收听：深夜爵士电台', url: 'https://radio.example.com/jazz-night.m3u8' },
      { name: '正在收听：古典室内乐频道', url: 'https://radio.example.com/chamber-flac.ogg' },
      { name: '正在收听：合成器与环境音', url: 'https://radio.example.com/ambient-synth.opus' },
    ]
    const cards = [...radio.querySelectorAll<HTMLButtonElement>('[data-radio-pick]')]
    const nowEl = radio.querySelector<HTMLElement>('[data-radio-now]')
    const urlEl = radio.querySelector<HTMLElement>('[data-radio-url]')
    cards.forEach((c, idx) => {
      c.addEventListener('click', () => {
        cards.forEach(x => { x.classList.toggle('is-active', x === c); x.setAttribute('aria-selected', x === c ? 'true' : 'false') })
        if (nowEl) nowEl.textContent = stations[idx].name
        if (urlEl) urlEl.textContent = stations[idx].url
      })
    })
  }
}

/* 6. 插件：权限确认清单与试运行 */
{
  const perm = document.querySelector<HTMLElement>('[data-perm-demo]')
  if (perm) {
    const items = [
      { name: '弹幕源（兼容弹弹play）', meta: 'v1.0.4 · 扩展点：danmaku', domains: [['api.dandanplay.example.com', '匹配分集与拉取弹幕'], ['cdn.danmaku.example.com', '缓存静态剧集索引']] },
      { name: 'WebDAV 备份目标', meta: 'v1.0.3 · 扩展点：backup.target', domains: [['dav.nas.example.com', '上传与校验 age 加密备份文件']] },
      { name: 'AI 模型接口（OpenAI 兼容）', meta: 'v1.0.3 · 扩展点：ai', domains: [['api.llm.example.com', '翻译简介、生成智能片单条件']] },
    ]
    const tabs = [...perm.querySelectorAll<HTMLButtonElement>('[data-perm-pick]')]
    const nameEl = perm.querySelector<HTMLElement>('[data-perm-name]')
    const metaEl = perm.querySelector<HTMLElement>('[data-perm-meta]')
    const domEl = perm.querySelector<HTMLElement>('[data-perm-domains]')
    tabs.forEach((t, idx) => {
      t.addEventListener('click', () => {
        const it = items[idx]
        tabs.forEach(x => { x.classList.toggle('is-active', x === t); x.setAttribute('aria-selected', x === t ? 'true' : 'false') })
        if (nameEl) nameEl.textContent = it.name
        if (metaEl) metaEl.textContent = it.meta
        if (domEl) domEl.innerHTML = it.domains.map(([d, desc]) => `<li><code>${d}</code><span>${desc}</span></li>`).join('')
      })
    })
  }

  const codeWin = document.querySelector<HTMLElement>('[data-plugincode-demo]')
  if (codeWin) {
    const examples = [
      {
        code: `definePlugin({\n  danmaku: {\n    match(q) {\n      return { ok: true, data: { items: findEpisode(q) } }\n    },\n    fetch(q) {\n      const res = http.fetch(url.resolve(config.baseUrl, q.episodeId))\n      return {\n        ok: true,\n        data: { comments: parseXml(res.body) },\n        cache: { store: 'disk', maxAgeSec: 86400 },\n      }\n    },\n  },\n  test() {\n    return { ok: true, data: { message: '弹幕源连接正常，耗时 42 ms' } }\n  },\n})`,
        out: `{\n  "ok": true,\n  "extension": "danmaku",\n  "matched": "盐湖校音日 (2025)",\n  "comments": 318,\n  "cache": "disk · 24h"\n}`,
        msg: '试运行通过：在独立进程返回 318 条弹幕并写入磁盘缓存。',
      },
      {
        code: `definePlugin({\n  metadata: {\n    search(q) {\n      const res = http.fetch(url.resolve(config.api, '/search?q=' + q.title))\n      return { ok: true, data: { items: parseMovies(res.body) } }\n    },\n    detail(q) {\n      const res = http.fetch(url.resolve(config.api, '/movie/' + q.id))\n      return { ok: true, data: parseDetail(res.body) }\n    },\n  },\n  test() {\n    return { ok: true, data: { message: '元数据接口可用' } }\n  },\n})`,
        out: `{\n  "ok": true,\n  "extension": "metadata",\n  "title": "盐湖校音日",\n  "year": 2025,\n  "posters": 2\n}`,
        msg: '试运行通过：返回片名、简介、年份与海报列表，不会覆盖本地已锁定的 NFO。',
      },
      {
        code: `definePlugin({\n  'backup.target': {\n    upload(ctx) {\n      const res = http.fetch(url.resolve(config.webdav, ctx.filename), {\n        method: 'PUT',\n        body: ctx.encryptedStream,\n      })\n      return { ok: res.status < 300 }\n    },\n  },\n  test() {\n    return { ok: true, data: { message: 'WebDAV 写入权限验证通过' } }\n  },\n})`,
        out: `{\n  "ok": true,\n  "extension": "backup.target",\n  "target": "dav.nas.example.com",\n  "encrypted": "age",\n  "size": "42.6 MB"\n}`,
        msg: '试运行通过：仅接收加密流，插件本身不接触明文数据库。',
      },
    ]
    let cur = 0
    const tabs = [...codeWin.querySelectorAll<HTMLButtonElement>('[data-code-pick]')]
    const bodyEl = codeWin.querySelector<HTMLElement>('[data-code-body]')
    const jsonEl = codeWin.querySelector<HTMLElement>('[data-out-json]')
    const statusEl = codeWin.querySelector<HTMLElement>('[data-out-status]')
    const noteEl = codeWin.querySelector<HTMLElement>('[data-out-note]')
    const runBtn = codeWin.querySelector<HTMLButtonElement>('[data-code-run]')

    const render = (ran: boolean) => {
      const ex = examples[cur]
      if (bodyEl) bodyEl.textContent = ex.code
      if (jsonEl) jsonEl.textContent = ex.out
      if (statusEl) statusEl.textContent = ran ? 'test() 返回 ok: true' : '等待试运行'
      if (noteEl) noteEl.textContent = ran ? ex.msg : '点击右上角「执行 test() 试运行」模拟插件在隔离进程中的返回。'
    }
    tabs.forEach((t, idx) => {
      t.addEventListener('click', () => {
        cur = idx
        tabs.forEach(x => { x.classList.toggle('is-active', x === t); x.setAttribute('aria-selected', x === t ? 'true' : 'false') })
        render(false)
      })
    })
    runBtn?.addEventListener('click', () => render(true))
  }
}

/* 7. 客户端：App 填写向导 + 设备专用密码 + 外部播放器 */
{
  const wiz = document.querySelector<HTMLElement>('[data-client-wizard]')
  if (wiz) {
    const specs: Record<string, { name: string; desc: string; proto: string; type: string; url: string; passLabel: string; pass: string; subsonic?: boolean; qrNote: string }> = {
      infuse: { name: 'Infuse', desc: '在新增媒体服务器中选择「Emby」，填入下方地址与账号，即可同步观看进度与收藏。', proto: 'Emby 协议', type: 'Emby', url: 'https://media.example.com', passLabel: '账号密码', pass: '使用当前 FYMS 登录密码', qrNote: 'Apple 设备支持 iCloud 同步配置' },
      yamby: { name: 'Yamby', desc: '选择 Emby 服务器接入，可同时看片与听歌，并显示逐行或逐字歌词。', proto: 'Emby 协议', type: 'Emby', url: 'https://media.example.com', passLabel: '账号密码', pass: '使用当前 FYMS 登录密码', qrNote: '支持在客户端切换内外网线路' },
      feishin: { name: 'Feishin', desc: '选择 Navidrome 或 Subsonic 服务器，填入音乐接口地址与该设备的专用密码。', proto: 'Subsonic 协议', type: 'Subsonic / Navidrome', url: 'https://media.example.com', passLabel: '设备专用密码', pass: 'fyms-dev-8k2p-9x4m', subsonic: true, qrNote: '每台桌面与手机单独授权，可随时吊销' },
      yinliu: { name: '音流', desc: '在服务列表中选择 Subsonic，管理员在后台启用后即可用设备专用密码登录。', proto: 'Subsonic 协议', type: 'Subsonic', url: 'https://media.example.com', passLabel: '设备专用密码', pass: 'fyms-dev-3r7q-5t1n', subsonic: true, qrNote: '手机端扫码导入或一键复制密码' },
      symfonium: { name: 'Symfonium', desc: '添加 Subsonic 媒体提供方，支持无损缓存、离线歌单与歌词同步。', proto: 'Subsonic 协议', type: 'Subsonic', url: 'https://media.example.com', passLabel: '设备专用密码', pass: 'fyms-dev-6w9c-2b8v', subsonic: true, qrNote: '支持车载 Android Auto 与离线缓存' },
    }
    const btns = [...wiz.querySelectorAll<HTMLButtonElement>('[data-cw-pick]')]
    const genBtn = wiz.querySelector<HTMLButtonElement>('[data-cw-gen]')
    const copyUrlBtn = wiz.querySelector<HTMLButtonElement>('[data-cw-copy="url"]')
    const set = (sel: string, val: string) => { const el = wiz.querySelector<HTMLElement>(sel); if (el) el.textContent = val }

    btns.forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.dataset.cwPick || 'infuse'
        const sp = specs[key]
        if (!sp) return
        btns.forEach(b => { b.classList.toggle('is-active', b === btn); b.setAttribute('aria-selected', b === btn ? 'true' : 'false') })
        set('[data-cw-name]', sp.name)
        set('[data-cw-desc]', sp.desc)
        set('[data-cw-proto]', sp.proto)
        set('[data-cw-type]', sp.type)
        set('[data-cw-url]', sp.url)
        set('[data-cw-pass-label]', sp.passLabel)
        set('[data-cw-pass]', sp.pass)
        set('[data-cw-qr-note]', sp.qrNote)
        if (genBtn) genBtn.hidden = !sp.subsonic
      })
    })
    genBtn?.addEventListener('click', () => {
      const rand = () => Math.random().toString(36).slice(2, 6)
      set('[data-cw-pass]', `fyms-dev-${rand()}-${rand()}`)
    })
    copyUrlBtn?.addEventListener('click', async () => {
      const url = wiz.querySelector<HTMLElement>('[data-cw-url]')?.textContent || ''
      try {
        await navigator.clipboard.writeText(url)
        copyUrlBtn.textContent = '已复制'
        setTimeout(() => { copyUrlBtn.textContent = '复制' }, 1400)
      } catch {}
    })
  }

  const ext = document.querySelector<HTMLElement>('[data-ext-demo]')
  if (ext) {
    const schemes: Record<string, string> = {
      potplayer: 'potplayer://https://media.example.com/Videos/sundial/stream.mkv?Static=true',
      iina: 'iina://weblink?url=https://media.example.com/Videos/sundial/stream.mkv',
      vlc: 'vlc://https://media.example.com/Videos/sundial/stream.mkv',
      nplayer: 'nplayer-https://media.example.com/Videos/sundial/stream.mkv',
    }
    const btns = [...ext.querySelectorAll<HTMLButtonElement>('[data-ext-pick]')]
    const out = ext.querySelector<HTMLElement>('[data-ext-scheme]')
    btns.forEach(btn => {
      btn.addEventListener('click', () => {
        btns.forEach(b => b.classList.toggle('is-active', b === btn))
        if (out) out.textContent = schemes[btn.dataset.extPick || 'potplayer']
      })
    })
  }
}

/* 8. 管理：实时会话远程暂停、用户权限、加密备份、防误删 */
{
  const live = document.querySelector<HTMLElement>('[data-live-demo]')
  if (live) {
    const btn = live.querySelector<HTMLButtonElement>('[data-remote-toggle]')
    const row = live.querySelector<HTMLElement>('[data-remote-row]')
    const activeEl = live.querySelector<HTMLElement>('[data-live-active]')
    const bwEl = live.querySelector<HTMLElement>('[data-live-bw]')
    let paused = false
    btn?.addEventListener('click', () => {
      paused = !paused
      row?.classList.toggle('is-paused', paused)
      btn.textContent = paused ? '恢复播放' : '远程暂停'
      if (activeEl) activeEl.textContent = paused ? '2 路' : '3 路'
      if (bwEl) bwEl.textContent = paused ? '34.4 Mbps' : '46.8 Mbps'
    })
  }

  const up = document.querySelector<HTMLElement>('[data-userperm-demo]')
  if (up) {
    const profiles = [
      { libs: ['movies', 'tv', 'music'], streams: '不限', rate: '120 次 / 分钟', ctrl: '允许' },
      { libs: ['movies', 'tv', 'music'], streams: '3 路', rate: '120 次 / 分钟', ctrl: '仅自己' },
      { libs: ['movies', 'tv'], streams: '2 路', rate: '60 次 / 分钟', ctrl: '关闭' },
    ]
    const tabs = [...up.querySelectorAll<HTMLButtonElement>('[data-up-pick]')]
    const checks = [...up.querySelectorAll<HTMLButtonElement>('[data-up-lib]')]
    const set = (sel: string, val: string) => { const el = up.querySelector<HTMLElement>(sel); if (el) el.textContent = val }
    tabs.forEach((t, idx) => {
      t.addEventListener('click', () => {
        const p = profiles[idx]
        tabs.forEach(x => { x.classList.toggle('is-active', x === t); x.setAttribute('aria-selected', x === t ? 'true' : 'false') })
        checks.forEach(c => {
          const on = p.libs.includes(c.dataset.upLib || '')
          c.classList.toggle('is-on', on)
          c.setAttribute('aria-pressed', on ? 'true' : 'false')
        })
        set('[data-up-streams]', p.streams)
        set('[data-up-rate]', p.rate)
        set('[data-up-ctrl]', p.ctrl)
      })
    })
    checks.forEach(c => {
      c.addEventListener('click', () => {
        const on = c.classList.toggle('is-on')
        c.setAttribute('aria-pressed', on ? 'true' : 'false')
      })
    })
  }

  const bk = document.querySelector<HTMLElement>('[data-backup-demo]')
  if (bk) {
    const runBtn = bk.querySelector<HTMLButtonElement>('[data-backup-run]')
    const steps = [...bk.querySelectorAll<HTMLElement>('[data-bk-step]')]
    const status = bk.querySelector<HTMLElement>('[data-backup-status]')
    let busy = false
    runBtn?.addEventListener('click', () => {
      if (busy) return
      busy = true
      steps.forEach(s => { s.classList.remove('is-done', 'is-running') })
      const msgs = ['正在导出数据库与观看记录…', '正在使用 age 恢复公钥本地加密…', '正在上传至 WebDAV 并校验完整性…']
      steps.forEach((s, i) => {
        setTimeout(() => {
          if (i > 0) { steps[i - 1].classList.remove('is-running'); steps[i - 1].classList.add('is-done') }
          s.classList.add('is-running')
          if (status) status.textContent = msgs[i]
        }, i * 380)
      })
      setTimeout(() => {
        steps[steps.length - 1].classList.remove('is-running')
        steps[steps.length - 1].classList.add('is-done')
        if (status) status.textContent = '模拟备份完成 · 42.6 MB · age 加密校验通过'
        busy = false
      }, 1250)
    })
  }

  const scan = document.querySelector<HTMLElement>('[data-scan-demo]')
  if (scan) {
    const badge = scan.querySelector<HTMLElement>('[data-scan-badge]')
    const desc = scan.querySelector<HTMLElement>('[data-scan-desc]')
    scan.querySelector<HTMLButtonElement>('[data-scan-keep]')?.addEventListener('click', () => {
      if (badge) badge.textContent = '已保留记录'
      if (desc) desc.textContent = '已保持媒体库条目不变，等待挂载恢复后自动重新关联播放。'
    })
    scan.querySelector<HTMLButtonElement>('[data-scan-confirm]')?.addEventListener('click', () => {
      if (badge) badge.textContent = '已确认清理'
      if (desc) desc.textContent = '已按管理员确认清理失效索引记录，原目录文件不受影响。'
    })
  }
}
