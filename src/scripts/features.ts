// 功能页里的演示。文字和数字都由页面给，这里只管切换
const text = document.getElementById('fyms-feature-data')?.textContent
const data: any = text ? JSON.parse(text) : {}

const put = (root: HTMLElement, selector: string, value: string) => {
  const node = root.querySelector<HTMLElement>(selector)
  if (node) node.textContent = value
}
/** 一组按钮里只选一个 */
function pick(root: HTMLElement, selector: string, change: (index: number, button: HTMLButtonElement) => void) {
  const buttons = [...root.querySelectorAll<HTMLButtonElement>(selector)]
  buttons.forEach((button, index) => button.addEventListener('click', () => {
    for (const one of buttons) {
      one.classList.toggle('is-active', one === button)
      one.setAttribute(one.hasAttribute('aria-pressed') ? 'aria-pressed' : 'aria-selected', String(one === button))
    }
    change(index, button)
  }))
}
const demo = (name: string, run: (root: HTMLElement) => void) => {
  const root = document.querySelector<HTMLElement>(`[data-${name}]`)
  if (root) run(root)
}

/* 影视 */
demo('version-demo', root => pick(root, '[data-ver-pick]', index => {
  for (const key of ['bitrate', 'video', 'audio']) put(root, `[data-v="${key}"]`, data.versions[index][key])
}))

demo('subcal-demo', root => {
  const marker = root.querySelector<HTMLElement>('[data-sub-marker]')
  const format = (seconds: number) => `00:${String(Math.floor(seconds / 60)).padStart(2, '0')}:${(seconds % 60).toFixed(1).padStart(4, '0')}`
  let offset = 0
  const set = (value: number) => {
    // 刻度只画到前后 3 秒，播放器里最多能调 10 秒
    offset = Math.max(-3, Math.min(3, value))
    if (marker) marker.style.left = `${((offset + 3) / 6) * 100}%`
    put(root, '[data-sub-status]', `${offset > 0 ? '+' : offset < 0 ? '−' : ''}${Math.abs(offset).toFixed(1)}s`)
    data.cues.forEach((base: number, i: number) => put(root, `[data-cue-t="${i}"]`, format(base + offset)))
  }
  root.querySelectorAll<HTMLButtonElement>('[data-sub-delta]').forEach(button => button.addEventListener('click', () => set(offset + Number(button.dataset.subDelta))))
  root.querySelector('[data-sub-reset]')?.addEventListener('click', () => set(0))
})

demo('chapter-demo', root => {
  const images = [...root.querySelectorAll<HTMLElement>('[data-ch-img]')]
  pick(root, '[data-ch-pick]', index => {
    images.forEach((image, i) => image.classList.toggle('is-active', i === index))
    const one = data.chapters[index]
    put(root, '[data-ch-num]', one.number)
    put(root, '[data-ch-title]', one.title)
    put(root, '[data-ch-time]', one.time)
  })
})

/* 音乐 */
demo('mlib-demo', root => {
  const list = root.querySelector<HTMLElement>('[data-mlib-tracks]')
  pick(root, '[data-mlib-pick]', index => {
    const one = data.albums[index]
    put(root, '[data-mlib-title]', one.title)
    put(root, '[data-mlib-sub]', one.sub)
    put(root, '[data-mlib-fmt]', one.quality)
    put(root, '[data-mlib-cue]', one.split)
    list?.replaceChildren(...one.tracks.map((track: string[]) => {
      const row = document.createElement('li')
      track.forEach((value, i) => row.append(Object.assign(document.createElement(['span', 'strong', 'em'][i]), { textContent: value })))
      return row
    }))
  })
})

demo('mrule-demo', root => {
  const rows = [...root.querySelectorAll<HTMLElement>('[data-rules]')]
  pick(root, '[data-mrule]', index => {
    for (const row of rows) row.classList.toggle('is-hidden', !row.dataset.rules!.split(',').includes(String(index)))
    put(root, '[data-mrule-count]', data.summaries[index])
  })
})

demo('radio-demo', root => pick(root, '[data-radio-pick]', index => {
  const one = data.stations[index]
  put(root, '[data-radio-now]', data.now.replace('{name}', one.name))
  put(root, '[data-radio-url]', one.url)
}))

/* 插件 */
demo('perm-demo', root => pick(root, '[data-perm-pick]', index => {
  root.querySelectorAll<HTMLElement>('[data-perm-panel]').forEach((panel, i) => { panel.hidden = i !== index })
}))

demo('plugincode-demo', root => {
  const out = root.querySelector<HTMLElement>('[data-out-json]')
  let current = 0
  const show = (ran: boolean) => {
    const one = data.samples[current]
    put(root, '[data-code-body]', one.code)
    put(root, '[data-code-call]', `> ${one.call}`)
    put(root, '[data-out-status]', ran ? data.done : data.ready)
    if (out) { out.textContent = one.result; out.hidden = !ran }
  }
  pick(root, '[data-code-pick]', index => { current = index; show(false) })
  root.querySelector('[data-code-run]')?.addEventListener('click', () => show(true))
})

/* 客户端 */
demo('client-wizard', root => {
  const generate = root.querySelector<HTMLButtonElement>('[data-cw-gen]')
  const once = root.querySelector<HTMLElement>('[data-cw-once]')
  const copy = root.querySelector<HTMLButtonElement>('[data-cw-copy]')
  // 和 FYMS 一样：四组，每组四个字符，去掉容易看错的
  const letters = 'abcdefghjkmnpqrstuvwxyz23456789'
  const password = () => Array.from({ length: 4 }, () => Array.from({ length: 4 }, () => letters[Math.floor(Math.random() * letters.length)]).join('')).join('-')
  const set = (value: string, made: boolean) => { put(root, '[data-cw="pass"]', value); if (once) once.hidden = !made }
  pick(root, '[data-cw-pick]', index => {
    const one = data.apps[index]
    for (const key of ['name', 'text', 'type']) put(root, `[data-cw="${key}"]`, one[key])
    put(root, '[data-cw="proto"]', one.music ? data.subsonic : data.emby)
    if (generate) generate.hidden = !one.music
    set(one.music ? '—' : data.own, false)
  })
  generate?.addEventListener('click', () => set(password(), true))
  copy?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(data.server)
      copy.textContent = data.copied
      setTimeout(() => { copy.textContent = data.copy }, 1400)
    } catch { /* 浏览器不让写剪贴板 */ }
  })
})

demo('ext-demo', root => pick(root, '[data-ext-pick]', (_, button) => put(root, '[data-ext-url]', data.players[button.dataset.extPick!])))

/* 管理 */
demo('live-demo', root => {
  const button = root.querySelector<HTMLButtonElement>('[data-remote-toggle]')
  const row = root.querySelector<HTMLElement>('[data-remote-row]')
  button?.addEventListener('click', () => {
    const paused = !row?.classList.contains('is-paused')
    row?.classList.toggle('is-paused', paused)
    button.title = paused ? data.play : data.pause
    button.setAttribute('aria-label', button.title)
    // 暂停后会话还在，只是不再传输
    put(root, '[data-live-client]', paused ? `${data.client} · ${data.paused}` : data.client)
    put(root, '[data-live-transfers]', paused ? '2' : '3')
    put(root, '[data-live-rate]', data.rate[paused ? 1 : 0])
  })
})

demo('userperm-demo', root => {
  const checks = [...root.querySelectorAll<HTMLButtonElement>('[data-up-lib]')]
  const mark = (check: HTMLButtonElement, on: boolean) => { check.classList.toggle('is-on', on); check.setAttribute('aria-pressed', String(on)) }
  pick(root, '[data-up-pick]', index => {
    const one = data.profiles[index]
    checks.forEach((check, i) => mark(check, one.libraries[i]))
    for (const key of ['streams', 'download', 'requests']) put(root, `[data-up="${key}"]`, one[key])
  })
  for (const check of checks) check.addEventListener('click', () => mark(check, !check.classList.contains('is-on')))
})

demo('backup-demo', root => {
  const button = root.querySelector<HTMLButtonElement>('[data-backup-run]')
  const steps = [...root.querySelectorAll<HTMLElement>('[data-bk-step]')]
  const wait = (ms: number) => new Promise(done => setTimeout(done, ms))
  button?.addEventListener('click', async () => {
    button.disabled = true
    for (const step of steps) step.classList.remove('is-done')
    for (const [i, step] of steps.entries()) {
      step.classList.add('is-running')
      put(root, '[data-backup-status]', data.backup.running[i])
      await wait(480)
      step.classList.replace('is-running', 'is-done')
    }
    put(root, '[data-backup-status]', data.backup.just)
    button.disabled = false
  })
})

demo('scan-demo', root => {
  const ask = root.querySelector<HTMLButtonElement>('[data-scan-ask]')
  const pop = root.querySelector<HTMLElement>('[data-scan-pop]')
  ask?.addEventListener('click', () => { if (pop) pop.hidden = !pop.hidden })
  root.querySelector('[data-scan-cancel]')?.addEventListener('click', () => { if (pop) pop.hidden = true })
  root.querySelector('[data-scan-remove]')?.addEventListener('click', () => {
    if (pop) pop.hidden = true
    if (ask) { ask.textContent = data.holds.removed; ask.disabled = true }
  })
})

export {}
