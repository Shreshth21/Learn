import { key, type Lab } from './kit'
import { kill, start, tick, WAIT, type Event, type Flight, type Mode, type Net } from './tcp'

export function mount(lab: Lab) {
  const { $, all, say, win, clear, calm } = lab
  const stage = $('.st'), air = $('[data-air]'), go = $<HTMLButtonElement>('[data-go]'), pause = $<HTMLButtonElement>('[data-pause]'), clock = $('[data-clock]'), pips = all('[data-pips] i'), slots = all('[data-tray] li')
  const make = { data: $<HTMLTemplateElement>('[data-data]'), ack: $<HTMLTemplateElement>('[data-ack]') }
  let mode: Mode = 'tcp', net: Net = start(mode), running = false, last = 0, shot = 0, seen = true
  const lost = new Set<number>(), els = new Map<number, HTMLElement>()

  /** Where a packet is, in pixels. */
  const place = (f: { kind: string; p: number }) => {
    const a = $(f.kind === 'data' ? '.lane.a' : '.lane.b'), from = a.offsetLeft - 27, len = a.offsetWidth, p = Math.min(1, f.p)
    return `translate(${from + len * (f.kind === 'data' ? p : 1 - p)}px, ${a.offsetTop - 27}px)`
  }
  const build = (f: Flight | { kind: 'data'; n: number; again?: boolean }) => {
    const el = make[f.kind].content.firstElementChild!.cloneNode(true) as HTMLButtonElement
    if (f.kind === 'data') el.querySelector('.num')!.textContent = String(f.n); else el.firstElementChild!.textContent = `need ${f.n}`
    el.classList.toggle('again', !!f.again)
    el.setAttribute('aria-label', f.kind === 'data' ? `Destroy packet ${f.n}` : `Destroy the ACK that says: next I need ${f.n}`)
    return el
  }
  const draw = () => {
    for (const f of net.flights) {
      let el = els.get(f.id)
      if (!el) { el = build(f); el.addEventListener('pointerdown', (e) => { e.preventDefault(); hit(f.id) }); el.addEventListener('click', () => hit(f.id)); els.set(f.id, el); air.append(el) }
      el.style.transform = place(f)
    }
    for (const [id, el] of els) if (!net.flights.some((f) => f.id === id)) { if (el === document.activeElement) focusNext(el); el.remove(); els.delete(id) }
    pips.forEach((p, i) => p.classList.toggle('on', i < net.repeats))
    clock.style.transform = `scaleX(${net.clock === null ? 0 : Math.min(1, net.clock / Math.max(WAIT, net.wait))})`
    clock.classList.toggle('low', net.clock !== null && net.clock < 1.6)
    slots.forEach((s, i) => { const n = i + 1; s.className = net.app.includes(n) ? 'in' : net.got.has(n) ? 'held' : mode === 'udp' && net.over ? 'gone' : ''; s.setAttribute('aria-label', `${n}: ${net.app.includes(n) ? 'delivered' : net.got.has(n) ? 'arrived, waiting for an earlier one' : 'not here'}`) })
  }
  const focusNext = (el: HTMLElement) => { const n = (el.nextElementSibling ?? el.previousElementSibling) as HTMLElement | null; (n ?? pause).focus({ preventScroll: true }) }
  const hit = (id: number) => {
    const f = net.flights.find((x) => x.id === id)
    if (!f) return
    const boom = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    boom.setAttribute('viewBox', '-27 -30 54 60'); boom.setAttribute('class', 'boom'); boom.innerHTML = '<path d="M-10 -10L10 10M10 -10L-10 10"/>'
    boom.style.transform = place(f)
    stage.append(boom)
    boom.animate(calm ? [{ opacity: 1 }, { opacity: 0 }] : [{ opacity: 1, scale: 0.6 }, { opacity: 1, scale: 1.15, offset: 0.3 }, { opacity: 0, scale: 1.3 }], { duration: 620, easing: 'cubic-bezier(.23,1,.32,1)' }).onfinish = () => boom.remove()
    kill(net, id); shot++
    if (f.kind === 'data') lost.add(f.n)
    say(f.kind === 'ack' ? `That ACK is gone. Watch whether anyone misses it.` : mode === 'udp' ? `Packet ${f.n} is gone. UDP has no idea.` : `Packet ${f.n} is gone. Nobody has told the sender.`)
    draw()
    if (!running && !calm) loop()
  }
  const tell = (e: Event) => {
    if (e.type === 'held') say(`${e.n} arrived, but ${net.app.length + 1} is missing. The receiver keeps ${e.n} and asks for ${net.app.length + 1}.`)
    if (e.type === 'repeat' && net.repeats < 3) say(`The sender hears “I need ${e.n}” again. That’s ${net.repeats === 1 ? 'one repeat' : 'two repeats'}. It reacts at three.`)
    if (e.type === 'fast') say(`Three repeats. The sender resends ${e.n} right away, without waiting for its clock. Now find a loss that causes no repeats.`)
    if (e.type === 'again') say(`${e.n} was missing too, so it goes again at once.`)
    if (e.type === 'timeout') {
      const n = e.n, here = net.got.has(n)
      say(`Time’s up. The sender sends ${n} again, and will wait twice as long next time.`)
      if (here) win(`Packet ${n} had arrived. Only the ACK got lost, and the sender can’t tell the difference. With nothing else coming back, it waits, then sends it again.`, key('Now try UDP', () => set('udp')))
      else win(n >= net.total - 2 ? `Fewer than three packets came in behind ${n}, so there were never three repeated ACKs. The clock was all the sender had left. That’s why losing the end of a message hurts most.` : `There weren’t three repeated ACKs, so the clock was all the sender had left. Waiting for it is the slow way to find a loss.`, key('Now try UDP', () => set('udp')))
    }
    if (e.type === 'done') {
      if (mode === 'udp') say(lost.size ? `Done. The app got ${net.app.join(', ')}. Nobody noticed the gap, and nobody waited.` : 'Done. Nothing got lost this time, but UDP wouldn’t have known.')
      else if (!shot) say('All six arrived and were confirmed. Send again, and destroy one this time.')
      else if (!net.timeouts) say(net.fasts ? 'All six arrived, and the sender never had to wait for its clock. Which packet has too few behind it to cause three repeats?' : 'Nobody missed it: a later ACK covers all the earlier ones. Try a packet instead.')
      else say('All six arrived in the end.')
    }
  }
  const advance = (dt: number) => { const first = net.t === 0, ev = tick(net, dt); if (first) label(); ev.forEach(tell); draw(); if (net.over) stop() }
  const loop = () => {
    running = true; last = performance.now(); label()
    const frame = (now: number) => {
      if (!running) return
      // A packet with keyboard focus moves slower, so there's time to choose.
      const slow = air.contains(document.activeElement) && document.activeElement!.matches(':focus-visible') ? 0.3 : 1
      if (seen) advance((Math.max(1, Math.min(60, now - last)) / 1000) * slow)
      last = now
      if (running) requestAnimationFrame(frame)
    }
    requestAnimationFrame(frame)
  }
  const stop = () => { running = false; label() }
  const label = () => {
    const mid = net.t > 0 && !net.over
    go.textContent = mid ? 'Start over' : net.over ? 'Send again' : 'Send 6 packets'
    pause.disabled = !mid; pause.textContent = calm ? 'Next moment' : running || !mid ? 'Pause' : 'Go on'
  }
  /** Before the start: the packets wait in line. */
  const ready = () => {
    running = false; net = start(mode); shot = 0; lost.clear(); els.forEach((e) => e.remove()); els.clear(); air.replaceChildren()
    draw()
    for (let n = net.total; n >= 1; n--) { const el = build({ kind: 'data', n }); el.classList.add('queued'); el.tabIndex = -1; el.setAttribute('aria-hidden', 'true'); el.style.transform = place({ kind: 'data', p: 0.04 + (net.total - n) * 0.165 }); air.append(el) }
    label()
  }
  const set = (m: Mode) => { mode = m; clear(); stage.classList.toggle('udp', m === 'udp'); $('[data-gauges]').classList.toggle('off', m === 'udp'); all('[data-mode]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === m))); ready(); say(m === 'udp' ? 'UDP: no ACKs, no clock. Send six and destroy one. What does the app get?' : 'Six packets are ready. Press send, then tap one on its way.'); if (!lab.root.contains(document.activeElement)) go.focus({ preventScroll: true }) }

  go.addEventListener('click', () => { const mid = net.t > 0 && !net.over; ready(); clear(); if (mid) { say('Six packets are ready.'); return } air.replaceChildren(); say(matchMedia('(hover: hover)').matches ? 'Click a packet, or press its number, before it arrives.' : 'Tap a packet before it arrives.'); if (calm) { advance(0.02); label() } else loop() })
  pause.addEventListener('click', () => { if (calm) for (let i = 0; i < 20 && !net.over; i++) advance(0.03); else if (running) stop(); else loop() })
  all('[data-mode]').forEach((b) => b.addEventListener('click', () => set(b.dataset.mode as Mode)))
  lab.root.addEventListener('keydown', (e) => { if (e.metaKey || e.ctrlKey || e.altKey) return; const f = net.flights.find((x) => x.kind === 'data' && String(x.n) === e.key); if (f) hit(f.id) })
  new IntersectionObserver(([e]) => { seen = e!.isIntersecting }).observe(stage)
  addEventListener('resize', () => { if (net.t === 0) ready(); else draw() })
  ready()
}
