import { MOST, ROOM, find, first, insert, leaves, levels, scan, size, type Page, type Tree } from './btree'
import { key, type Lab } from './kit'

type Spot = { x: number; y: number }

export function mount({ $, say, win, clear, calm }: Lab) {
  const box = $('[data-tree]'), svg = $<SVGElement>('[data-links]'), num = $<HTMLInputElement>('[data-num]'), add = $<HTMLButtonElement>('[data-add]'), rand = $<HTMLButtonElement>('[data-rand]')
  let t: Tree = first(), at = new Map<number, Spot>(), won = false, anim = 0
  const els = new Map<number, HTMLElement>(), n = () => +num.value

  /** Levels are columns, from the root on the left to the leaves on the right. A parent sits in the middle of its children. */
  const layout = () => {
    const W = box.clientWidth, wide = W > 560, pw = wide ? 116 : 90, deep = levels(t.root), pad = wide ? 28 : 12, row = wide ? 54 : 47, out = new Map<number, Spot>()
    const col = (d: number) => (deep === 1 ? (W - pw) / 2 : pad + (d * (W - pw - pad * 2)) / (deep - 1))
    let i = 0
    const put = (p: Page, d: number): number => { const y = p.kids ? p.kids.map((c) => put(c, d + 1)).reduce((a, y, _, all) => a + y / all.length, 0) : 20 + i++ * row; out.set(p.id, { x: col(d), y }); return y }
    put(t.root, 0)
    box.style.setProperty('--pw', `${pw}px`)
    box.style.height = `${Math.max(4, i) * row + 28}px`
    return { out, pw }
  }
  const every = (p: Page): Page[] => [p, ...(p.kids ?? []).flatMap(every)]
  const place = (spots: Map<number, Spot>, pw: number) => {
    const { path } = find(t, n()), on = new Set(path.map((p) => p.id)), lv = leaves(t.root)
    for (const [id, s] of spots) els.get(id)!.style.transform = `translate(${s.x}px, ${s.y}px)`
    svg.innerHTML = every(t.root).flatMap((p) => (p.kids ?? []).map((c) => { const a = spots.get(p.id)!, b = spots.get(c.id)!, m = (a.x + pw + b.x) / 2; return `<path class="${on.has(p.id) && on.has(c.id) ? 'on' : ''}" d="M${a.x + pw} ${a.y + 17}C${m} ${a.y + 17} ${m} ${b.y + 17} ${b.x} ${b.y + 17}"/>` })).sort((a, b) => a.length - b.length || 0).join('')
      + lv.slice(1).map((l, i) => { const a = spots.get(lv[i]!.id)!, b = spots.get(l.id)!; return `<path class="chain" d="M${a.x + pw / 2} ${a.y + 37}V${b.y}"/>` }).join('')
  }
  const draw = (moving = false) => {
    const { path } = find(t, n()), on = new Set(path.map((p) => p.id)), pages = every(t.root)
    for (const p of pages) {
      let el = els.get(p.id)
      if (!el) { el = document.createElement('div'); if (els.size) el.classList.add('new'); els.set(p.id, el); box.append(el) }
      el.className = `pg ${p.kids ? 'in' : ''} ${on.has(p.id) ? 'on' : ''} ${p.keys.length === ROOM ? 'full' : ''} ${el.classList.contains('new') ? 'new' : ''}`
      el.innerHTML = Array.from({ length: ROOM }, (_, i) => (p.keys[i] === undefined ? '<s></s>' : `<b class="${p.keys[i] === n() && !p.kids ? 'hit' : ''}">${p.keys[i]}</b>`)).join('')
      el.setAttribute('role', 'img'); el.setAttribute('aria-label', `${p.kids ? 'Signposts' : 'Leaf'}: ${p.keys.join(', ')}${on.has(p.id) ? '. On the way' : ''}`)
    }
    for (const [id, el] of els) if (!pages.some((p) => p.id === id)) { el.remove(); els.delete(id) }
    const { out, pw } = layout(), from = at
    at = out
    cancelAnimationFrame(anim)
    if (moving && !calm) {
      const t0 = performance.now()
      const frame = (now: number) => {
        const k = Math.min(1, Math.max(0, now - t0) / 460), e = 1 - (1 - k) ** 4
        place(new Map([...out].map(([id, b]) => { const a = from.get(id) ?? b; return [id, { x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e }] })), pw)
        if (k < 1) anim = requestAnimationFrame(frame)
      }
      frame(t0)
    } else place(out, pw)
    $('[data-n]').textContent = String(n()); add.textContent = `Add ${n()}`
    $('[data-with]').textContent = String(path.length); $('[data-without]').textContent = String(scan(size(t))); $('[data-levels]').textContent = String(levels(t.root))
    add.disabled = find(t, n()).found || size(t) >= MOST; rand.disabled = size(t) >= MOST
  }
  const look = () => {
    clear(); draw()
    const { path, found } = find(t, n()), leaf = path.at(-1)!
    say(found ? `Looking for ${n()}. The signposts lead to one page, and there it is. ${path.length} pages read.` : `${n()} isn’t here yet. The signposts lead to the page where it belongs.${leaf.keys.length === ROOM ? ' That page is full.' : ' There’s room.'}`)
  }
  const put = () => {
    const k = n(), root = t.root.keys.length, r = insert(t, k)
    if (!r.added) return
    // New pages start where the page they split from is.
    for (const s of r.splits) { const a = at.get(s.id); if (a) at.set(s.right, a) }
    clear(); draw(true)
    const full = size(t) >= MOST ? ' That’s all that fits here. Start over to play again.' : ''
    if (r.taller && !won) { won = true; win(`The page for ${k} was full, so it split and sent ${r.splits[0]!.up} up as a new signpost. The root was full too, so it split as well, and a new root grew above it. That’s the only way this tree gets taller. So every leaf is always the same number of steps away.`, key('Add five more', async () => { for (let i = 0; i < 5; i++) { random(); await new Promise((ok) => setTimeout(ok, calm ? 0 : 650)) } })) }
    else if (r.taller) say(`The root split, so there’s a new level. ${levels(t.root)} pages to read now, for any number.`)
    else if (r.splits.length > 1) say(`Two splits: the leaf was full, and so was the page above it. The root still had room.${full}`)
    else if (r.splits.length) say(`That page was full, so it split in two. ${r.splits[0]!.up} went up as a new signpost.${full}`)
    else say(`There was room, so only one page changed.${root === ROOM && levels(t.root) === 2 ? ' The root is full, though. What if a leaf had to split now?' : ''}${full}`)
  }
  const random = () => {
    if (size(t) >= MOST) return
    const free = Array.from({ length: 99 }, (_, i) => i + 1).filter((k) => !find(t, k).found)
    num.value = String(free[Math.floor(Math.random() * free.length)]); put()
  }
  num.addEventListener('input', look)
  add.addEventListener('click', () => { put(); num.focus({ preventScroll: true }) })
  rand.addEventListener('click', random)
  $('[data-reset]').addEventListener('click', () => { t = first(); at = new Map(); won = false; els.forEach((e) => e.remove()); els.clear(); num.value = '42'; look() })
  new ResizeObserver(() => draw()).observe(box.parentElement!)
  draw()
}
