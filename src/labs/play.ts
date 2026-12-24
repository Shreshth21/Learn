/** Runs a lab that is made of rules and a picture. The rules say what can be done and what comes of it; this file only draws, listens and waits. */
import { key, type Lab } from './kit'
import { dialsHtml, keysHtml, type Dial, type Key } from './scene'

export interface State { /** The line under the picture. */ say: string; /** Set when the challenge is met: what was proved. */ won?: string; /** A button under the proof: [what it does, its text]. */ after?: [string, string]; /** Carry on by itself after this many milliseconds, with act(s, 'auto'). */ auto?: number }
export interface Rules<S extends State> { start: () => S; keys: (s: S) => Key[]; dials?: (s: S) => Dial[]; act: (s: S, id: string, value?: number) => S }
export interface Ui<S extends State> extends Rules<S> { /** Height of the picture on a phone. */ h: number; view: (s: S) => string }

export const play = <S extends State>(ui: Ui<S>) => ({ root, $, all, say, win, clear, calm }: Lab) => {
  const scene = $('[data-scene]'), keys = $('[data-keys]'), dials = $('[data-dials]'), last = new WeakMap<Element, string>()
  let s = ui.start(), timer = 0, seen = true, due = false, shown = ''

  /** Turn the old picture into the new one, piece by piece, so that things move and don't jump. */
  const paint = (html: string, first = false) => {
    const t = document.createElement('template'), old = new Map([...scene.children].map((e) => [(e as HTMLElement).dataset.k, e as HTMLElement]))
    t.innerHTML = html
    const focus = scene.contains(document.activeElement) ? (document.activeElement as HTMLElement).dataset.do : undefined
    for (const n of [...t.content.children] as HTMLElement[]) {
      const o = old.get(n.dataset.k), inner = n.innerHTML
      if (!o) { last.set(n, inner); scene.append(n); if (!calm && !first) n.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: 'ease-out' }); continue }
      old.delete(n.dataset.k)
      if (o.className !== n.className) o.className = n.className
      if (o.getAttribute('style') !== n.getAttribute('style')) o.setAttribute('style', n.getAttribute('style') ?? '')
      if (last.get(o) !== inner) { if (last.has(o) || o.innerHTML !== inner) o.innerHTML = inner; last.set(o, inner) }
    }
    old.forEach((e) => { delete e.dataset.k; e.style.pointerEvents = 'none'; [e, ...e.querySelectorAll<HTMLElement>('[data-do]')].forEach((x) => delete x.dataset.do); if (calm) e.remove(); else e.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200 }).onfinish = () => e.remove() })
    if (focus) scene.querySelector<HTMLElement>(`[data-do="${focus}"]`)?.focus({ preventScroll: true })
  }
  const controls = () => {
    const now = ui.keys(s), had = keys.contains(document.activeElement) ? (document.activeElement as HTMLElement).dataset.do : undefined
    const html = keysHtml(now), shape = now.map((k) => k.id + (k.group ?? '')).join()
    if (shape !== shown) { keys.innerHTML = html; shown = shape }
    else now.forEach((k) => { const b = keys.querySelector<HTMLButtonElement>(`[data-do="${k.id}"]`)!; if (b.textContent !== k.text) b.textContent = k.text; b.disabled = !!k.off; if (k.group) b.setAttribute('aria-pressed', String(!!k.on)) })
    if (had) { const b = keys.querySelector<HTMLButtonElement>(`[data-do="${had}"]:not(:disabled)`) ?? keys.querySelector<HTMLButtonElement>('button:not(:disabled)'); if (b !== document.activeElement) b?.focus({ preventScroll: true }) }
    const d = ui.dials?.(s) ?? []
    if (d.length !== dials.children.length) dials.innerHTML = dialsHtml(d)
    d.forEach((x, i) => { const el = dials.children[i]!, input = el.querySelector('input')!; el.querySelector('b')!.textContent = x.text; if (+input.value !== x.value) input.value = String(x.value); input.setAttribute('aria-valuetext', x.text) })
  }
  const set = (n: S) => {
    const inside = scene.contains(document.activeElement)
    s = n
    paint(ui.view(s)); controls()
    // The button you just pressed may be gone. Carry on at the controls, not at the top of the page.
    if (inside && !(document.activeElement as HTMLElement).dataset.do) keys.querySelector<HTMLElement>('button:not(:disabled)')?.focus({ preventScroll: true })
    if (s.won) { const again = s.after; win(s.won, ...(again ? [key(again[1], () => { run(again[0]); if (!root.contains(document.activeElement)) keys.querySelector<HTMLElement>('button:not(:disabled)')?.focus({ preventScroll: true }) })] : [])) } else clear()
    say(s.say)
    if (s.auto) timer = window.setTimeout(() => { if (seen) run('auto'); else due = true }, s.auto)
  }
  const run = (id: string, value?: number) => { clearTimeout(timer); due = false; set(ui.act(s, id, value)) }

  root.addEventListener('click', (e) => { const b = (e.target as Element).closest<HTMLButtonElement>('[data-do]'); if (b && !b.disabled) run(b.dataset.do!) })
  dials.addEventListener('input', (e) => { const i = e.target as HTMLInputElement; run(i.closest<HTMLElement>('[data-dial]')!.dataset.dial!, +i.value) })
  new IntersectionObserver(([e]) => { seen = e!.isIntersecting; if (seen && due) run('auto') }).observe(scene)
  shown = ui.keys(s).map((k) => k.id + (k.group ?? '')).join()
  all('.it').forEach((e) => last.set(e, e.innerHTML))
  paint(ui.view(s), true); controls()
}
