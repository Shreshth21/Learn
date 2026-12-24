import { readDone, setDone } from '../progress'
import { onShort } from './route'
const all = <T extends Element = HTMLElement>(q: string, root: ParentNode = document) => [...root.querySelectorAll<T>(q)]
// Not just `.next`: in some labs, the step that comes next has that class too.
const main = document.querySelector<HTMLElement>('main')!, box = document.querySelector<HTMLElement>('.next[data-course]')!, course = box.dataset.course!

// Progress
const id = box.dataset.id!, undo = box.querySelector<HTMLElement>('[data-undo]')!, flip = undo.querySelector('button')!
function paint() {
  const done = readDone(course), on = done.has(id)
  all('.rail [data-lesson]').forEach((a) => a.classList.toggle('done', done.has(a.dataset.lesson!)))
  all('[data-stud]').forEach((s) => s.classList.toggle('done', done.has(s.dataset.stud!.split('/')[1]!)))
  // Only for a lesson that's finished, or was until a moment ago.
  if (on) undo.hidden = false
  undo.querySelector('[data-undo-text]')!.textContent = on ? 'You’ve finished this lesson.' : 'It no longer counts as done.'; flip.textContent = on ? 'Mark as not done' : 'Mark as done'
}
paint()
all('[data-finish]').forEach((a) => a.addEventListener('click', () => setDone(course, id, true)))
flip.addEventListener('click', () => { setDone(course, id, !readDone(course).has(id)); paint() })
addEventListener('pageshow', (e) => { if (e.persisted) paint() })
// On the interview route, the next lesson is the next one on that.
if (onShort()) {
  const s = box.dataset.short ? JSON.parse(box.dataset.short) as { href: string; title: string; note: string } : null, go = box.querySelector<HTMLAnchorElement>('[data-onward]')
  if (go) { go.href = s?.href ?? '/'; go.textContent = s ? 'Done, next lesson' : 'Done, back to the big picture'; box.querySelector('[data-next]')!.textContent = s?.title ?? 'You’ve walked the interview route'; box.querySelector('[data-lead]')!.textContent = s ? `Next on the interview route${s.note && `, in ${s.note}`}` : 'That was its last lesson' }
}
document.querySelector('.rail [aria-current]')?.scrollIntoView({ block: 'nearest' })

// Why a section got its tag
all<HTMLButtonElement>('[data-why]').forEach((b) => b.addEventListener('click', () => b.setAttribute('aria-expanded', String(b.getAttribute('aria-expanded') !== 'true'))))

// Where you are in the page
const heads = all('h2[id], h3[id]', main)
const here = document.querySelector<HTMLElement>('[data-here]')!, title = here.textContent!, marks = all<HTMLElement>('[data-seg-of]')
let now = -2, due = false
function mark() {
  due = false
  const line = innerHeight * 0.28
  let k = heads.findIndex((h) => h.getBoundingClientRect().top > line) - 1
  if (k === -2) k = heads.length - 1
  if (k === now) return
  now = k
  here.textContent = k < 0 ? title : heads[k]!.textContent
  const order = new Map(heads.map((h, i) => [h.id, i]))
  marks.forEach((m) => { const i = order.get(m.dataset.segOf!) ?? -1; m.classList.toggle('past', i < k); m.classList.toggle('here', i === k); if (m.matches('.toc a, .sheet a')) { if (i === k) m.setAttribute('aria-current', 'location'); else m.removeAttribute('aria-current') } })
}
addEventListener('scroll', () => { if (!due) { due = true; requestAnimationFrame(mark) } }, { passive: true })
mark()

// The contents sheet, on small screens
const sheet = document.querySelector<HTMLDialogElement>('[data-sheet]')!
document.querySelector('[data-contents]')!.addEventListener('click', () => { sheet.showModal(); sheet.querySelector('[aria-current]')?.scrollIntoView({ block: 'center' }) })
sheet.addEventListener('click', (e) => { if (e.target === sheet || (e.target as Element).closest('a, [data-shut]')) sheet.close() })
