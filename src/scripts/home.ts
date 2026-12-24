import { readDone } from '../progress'
import { onShort, setShort } from './route'
import { startScene } from './scene'

const cache = new Map<string, Set<string>>()
const done = (id: string) => { const [c, l] = id.split('/') as [string, string]; if (!cache.has(c)) cache.set(c, readDone(c)); return cache.get(c)!.has(l) }
const all = <T extends HTMLElement>(q: string, root: ParentNode = document) => [...root.querySelectorAll<T>(q)]

// Studs and steps light up for finished lessons.
all('[data-stud]').forEach((s) => s.classList.toggle('done', done(s.dataset.stud!)))
all('[data-isle][href]').forEach((a) => {
  const studs = all('[data-stud]', a), n = studs.filter((s) => s.classList.contains('done')).length
  a.dataset.progress = n === studs.length ? `All ${n} lessons done` : n ? `${n} of ${studs.length} lessons done` : `${studs.length} lessons`
  a.querySelector('[data-count]')!.textContent = n === studs.length ? 'all done' : n ? `${n} of ${studs.length} done` : `${studs.length} lessons`
})

// The path: tick what's done, point at what's next.
const path = document.querySelector<HTMLElement>('[data-path]')!, rows = all('[data-row]'), panel = document.querySelector<HTMLElement>('[data-panel]')!, stages = all<HTMLDetailsElement>('[data-stage]')
rows.forEach((r) => { if (done(r.dataset.row!)) { r.classList.add('done'); r.querySelector('[data-state]')!.textContent = 'Done. ' } })
const set = (q: string, t: string) => { panel.querySelector(q)!.textContent = t }
function show(short: boolean) {
  path.classList.toggle('short', short)
  path.querySelector<HTMLElement>('[data-only]')!.hidden = !short
  const mine = rows.filter((r) => !short || 'core' in r.dataset), next = mine.find((r) => !r.classList.contains('done')), started = mine.some((r) => r.classList.contains('done')), d = panel.dataset
  stages.forEach((s) => {
    const of = mine.filter((r) => s.contains(r)), n = of.filter((r) => r.classList.contains('done')).length
    s.open = !!next && s.contains(next)
    s.querySelector('[data-stage-count]')!.textContent = n && n === of.length ? 'Done' : n ? `${n} of ${of.length} done` : `${of.length} ${of.length === 1 ? 'lesson' : 'lessons'}`
  })
  rows.forEach((r) => { r.classList.toggle('now', r === next); r.querySelector('[data-tag]')!.textContent = r !== next ? '' : started ? 'Next' : 'Start here' })
  if (next) Object.assign(d, { nextTitle: started ? `Next: ${next.dataset.title}` : next.dataset.title, nextText: next.dataset.note, nextGo: started ? 'Continue' : 'Start here', nextHref: next.querySelector('a')!.getAttribute('href') })
  else Object.assign(d, { nextTitle: short ? 'You’ve done the interview route' : 'You’ve done every lesson', nextText: 'Pick any part of the picture to go back to it.', nextGo: 'Start again', nextHref: rows[0]!.querySelector('a')!.getAttribute('href') })
  set('[data-title]', d.nextTitle!); set('[data-text]', d.nextText!); set('[data-go]', d.nextGo!); panel.querySelector<HTMLAnchorElement>('[data-go]')!.href = d.nextHref!
}
show(onShort())
all('[data-route]').forEach((b) => b.addEventListener('click', () => { const short = b.dataset.route === 'short'; setShort(short); show(short); (short ? path : b.closest('header')!).scrollIntoView({ block: 'start' }); path.querySelector<HTMLElement>(short ? '[data-route="all"]' : 'summary')!.focus({ preventScroll: true }) }))

startScene(document.querySelector<HTMLElement>('[data-scene]')!, panel)
