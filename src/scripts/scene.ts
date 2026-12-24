/** Brings the big picture to life: sends a request through it, and shows what each part is when you point at it. */
type Id = 'you' | 'networks' | 'os' | 'dbms' | 'ai'
const calm = matchMedia('(prefers-reduced-motion: reduce)')
const wide = matchMedia('(min-width: 760px)')

export function startScene(scene: HTMLElement, panel: HTMLElement) {
  const isle = (id: Id) => scene.querySelector<HTMLElement>(`[data-isle="${id}"]`)!
  const title = panel.querySelector<HTMLElement>('[data-title]')!, text = panel.querySelector<HTMLElement>('[data-text]')!, go = panel.querySelector<HTMLAnchorElement>('[data-go]')!
  const rest = { title: title.textContent!, text: text.textContent!, go: go.textContent!, href: go.getAttribute('href')! }
  let run = 0, picked: Id | null = null

  const show = (t: string, d: string, link?: [string, string]) => { title.textContent = t; text.textContent = d; go.textContent = link?.[0] ?? go.textContent; if (link) go.href = link[1] }
  const reset = () => { picked = null; scene.querySelectorAll('.isle').forEach((e) => e.classList.remove('on')); show(readRest().title, readRest().text, [readRest().go, readRest().href]) }
  const readRest = () => ({ ...rest, ...(panel.dataset.nextTitle ? { title: panel.dataset.nextTitle, text: panel.dataset.nextText!, go: panel.dataset.nextGo!, href: panel.dataset.nextHref! } : {}) })
  const pick = (id: Id) => {
    stop()
    picked = id
    scene.querySelectorAll('.isle').forEach((e) => e.classList.toggle('on', e === isle(id)))
    const d = isle(id).dataset
    show(d.name!, `${d.about}. ${d.progress}.`, [`Open ${d.name}`, isle(id).getAttribute('href')!])
  }

  // ---- the journey
  const wait = (ms: number) => new Promise((ok) => setTimeout(ok, ms))
  const stop = () => { run++; scene.querySelectorAll('.live').forEach((e) => e.classList.remove('live', 'back')); scene.querySelectorAll('.req').forEach((e) => e.classList.remove('go')); scene.querySelectorAll('.isle').forEach((e) => e.classList.remove('on')); scene.classList.remove('busy') }
  const travel = (key: string, back: boolean, me: number) => new Promise<void>((ok) => {
    const svg = scene.querySelector<SVGSVGElement>(wide.matches ? '.wide' : '.tall')!, path = svg.querySelector<SVGPathElement>(`[data-sig="${key}"]`)!, box = svg.querySelector<SVGGElement>('[data-req]')!
    path.classList.add('live'); path.classList.toggle('back', back); box.classList.toggle('back', back)
    if (calm.matches) { path.style.strokeDashoffset = '0'; setTimeout(ok, 500); return }
    const len = path.getTotalLength(), time = Math.max(420, len * (wide.matches ? 3.1 : 3.6)), t0 = performance.now()
    box.classList.add('go')
    const frame = (now: number) => {
      if (me !== run) return ok()
      const t = Math.min(1, (now - t0) / time), e = t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2, p = path.getPointAtLength(len * (back ? 1 - e : e))
      box.setAttribute('transform', `translate(${p.x} ${p.y - 5}) scale(${wide.matches ? 1 : 0.72})`)
      path.style.strokeDashoffset = String(back ? -(1 - e) : 1 - e)
      if (t < 1) requestAnimationFrame(frame); else { box.classList.remove('go'); ok() }
    }
    requestAnimationFrame(frame)
  })
  const send = async () => {
    stop(); picked = null
    const me = run, ok = () => me === run
    scene.classList.add('busy')
    const at = async (id: Id, t: string, d: string, ms: number) => { if (!ok()) return; isle(id).classList.add('on'); show(t, d); follow(id); await wait(ms); if (ok()) isle(id).classList.remove('on') }
    const hop = async (key: string, back = false) => { if (ok()) await travel(key, back, me) }
    await at('you', 'You tap', 'One request leaves your phone.', 700)
    await hop('you')
    await at('networks', 'It crosses the network', 'Its name becomes an address. The data is cut into packets, locked, and sent.', 3000)
    await hop('os')
    await at('os', 'It lands on a server', 'The kernel takes it in and gives a thread some time on a CPU core. Now your code runs.', 3000)
    await hop('dbms')
    await at('dbms', 'Your code asks the database', 'An index points at the right drawer, so it doesn’t have to open them all.', 3000)
    await hop('dbms', true)
    await hop('ai')
    await at('ai', 'Maybe it asks a model', 'The text climbs through the layers, and the answer comes out one token at a time.', 3200)
    await hop('ai', true)
    await hop('os', true)
    if (ok()) isle('networks').classList.add('on')
    await wait(500)
    await hop('you', true)
    if (!ok()) return
    await at('you', 'And back to you', 'That was one tap. Every lesson here is a closer look at one part of it.', 3600)
    if (ok()) { stop(); reset() }
  }
  /** On a phone the scene is taller than the screen, so keep the part that's busy in view. */
  const follow = (id: Id) => { if (wide.matches) return; const b = isle(id).getBoundingClientRect(); if (b.top < 70 || b.bottom > innerHeight - 150) scrollTo({ top: scrollY + b.top - (innerHeight - 150 - b.height) / 2, behavior: calm.matches ? 'auto' : 'smooth' }) }

  isle('you').addEventListener('click', send)
  let touch = false
  scene.addEventListener('pointerdown', (e) => { touch = e.pointerType !== 'mouse' })
  scene.addEventListener('keydown', () => { touch = false })
  for (const id of ['networks', 'os', 'dbms', 'ai'] as Id[]) {
    const el = isle(id)
    // With a finger there is no hover: the first tap shows what this is, the second one (or the button) opens it.
    el.addEventListener('click', (e) => { if (touch && picked !== id) { e.preventDefault(); pick(id) } })
    el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') pick(id) })
    el.addEventListener('focus', () => { if (!touch) pick(id) })
  }
  scene.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && picked) reset() })
  new IntersectionObserver(([e]) => scene.classList.toggle('seen', e!.isIntersecting)).observe(scene)
}
