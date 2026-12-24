import { progress, readDone, reset } from '../progress'
import { onShort, setShort } from './route'
import { startScene } from './scene'
import { ticks } from './ticks'

const done = (id: string) => { const [c, l] = id.split('/') as [string, string]; return readDone(c).has(l) }
const all = <T extends HTMLElement>(q: string, root: ParentNode = document) => [...root.querySelectorAll<T>(q)]

// Studs and steps light up for finished lessons.
function light() {
  all('[data-stud]').forEach((s) => s.classList.toggle('done', done(s.dataset.stud!)))
  all('[data-isle][href]').forEach((a) => {
    const studs = all('[data-stud]', a), n = studs.filter((s) => s.classList.contains('done')).length
    a.dataset.progress = n === studs.length ? `All ${n} lessons done` : n ? `${n} of ${studs.length} lessons done` : `${studs.length} lessons`
    a.querySelector('[data-count]')!.textContent = n === studs.length ? 'all done' : n ? `${n} of ${studs.length} done` : `${studs.length} lessons`
  })
}

// The path: tick what's done, point at what's next.
const path = document.querySelector<HTMLElement>('[data-path]')!, rows = all('[data-row]'), panel = document.querySelector<HTMLElement>('[data-panel]')!, stages = all<HTMLDetailsElement>('[data-stage]')
const set = (q: string, t: string) => { panel.querySelector(q)!.textContent = t }
/** `open`: fold out the stage with the next lesson, and only that one. */
function show(short: boolean, open = true) {
  path.classList.toggle('short', short)
  path.querySelector<HTMLElement>('[data-only]')!.hidden = !short
  const mine = rows.filter((r) => !short || 'core' in r.dataset), next = mine.find((r) => !r.classList.contains('done')), started = mine.some((r) => r.classList.contains('done')), d = panel.dataset
  stages.forEach((s) => {
    const of = mine.filter((r) => s.contains(r)), n = of.filter((r) => r.classList.contains('done')).length
    if (open) s.open = !!next && s.contains(next)
    s.querySelector('[data-stage-count]')!.textContent = n && n === of.length ? 'Done' : n ? `${n} of ${of.length} done` : `${of.length} ${of.length === 1 ? 'lesson' : 'lessons'}`
  })
  rows.forEach((r) => { r.querySelector('[data-state]')!.textContent = r.classList.contains('done') ? 'Done. ' : ''; r.classList.toggle('now', r === next); r.querySelector('[data-tag]')!.textContent = r !== next ? '' : started ? 'Next' : 'Start here' })
  if (next) Object.assign(d, { nextTitle: started ? `Next: ${next.dataset.title}` : next.dataset.title, nextText: next.dataset.note, nextGo: `${started ? 'Continue' : 'Start'} at step ${next.querySelector('.mark b')!.textContent}`, nextHref: next.querySelector('a')!.getAttribute('href') })
  else Object.assign(d, { nextTitle: short ? 'You’ve done the interview route' : 'You’ve done every lesson', nextText: 'Pick any part of the picture to go back to it.', nextGo: 'Start again', nextHref: rows[0]!.querySelector('a')!.getAttribute('href') })
  set('[data-title]', d.nextTitle!); set('[data-text]', d.nextText!); set('[data-go]', d.nextGo!); panel.querySelector<HTMLAnchorElement>('[data-go]')!.href = d.nextHref!
}
const told = path.querySelector<HTMLElement>('[data-told]')!, again = path.querySelector<HTMLElement>('[data-again]')!, ask = path.querySelector<HTMLDialogElement>('[data-ask]')!
const refresh = ticks((first) => { light(); show(onShort(), first); told.textContent = ''; again.hidden = !Object.values(progress()).some(Boolean) })

// Starting over. First say what that costs.
const many = (n: number, one: string, more: string) => (n ? [`${n} ${n === 1 ? one : more}`] : [])
again.querySelector('button')!.addEventListener('click', () => {
  const p = progress(), list = [...many(p.lessons, 'finished lesson', 'finished lessons'), ...many(p.labs, 'solved lab', 'solved labs'), ...many(p.answers, 'answered question', 'answered questions')], last = list.pop()!
  ask.querySelector('[data-lose]')!.textContent = `This clears ${list.length ? `${list.join(', ')} and ${last}` : last}`
  ask.returnValue = ''; ask.showModal()
})
ask.addEventListener('click', (e) => { if (e.target === ask) ask.close() })
ask.addEventListener('close', () => {
  if (ask.returnValue !== 'reset') return
  reset(); refresh(true); told.textContent = 'Your progress is cleared. This is where you start.'
  path.scrollIntoView({ block: 'start' }); path.querySelector<HTMLElement>('summary')!.focus({ preventScroll: true })
})
all('[data-route]').forEach((b) => b.addEventListener('click', () => { const short = b.dataset.route === 'short'; setShort(short); show(short); (short ? path : b.closest('header')!).scrollIntoView({ block: 'start' }); path.querySelector<HTMLElement>(short ? '[data-route="all"]' : 'summary')!.focus({ preventScroll: true }) }))

startScene(document.querySelector<HTMLElement>('[data-scene]')!, panel)
