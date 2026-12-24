import { readDone, setDone } from '../progress'

/** The square in front of each lesson. One press marks it as done, another takes that back. Calls `changed` at the start and after every change. */
export function ticks(changed: (first: boolean) => void) {
  const all = [...document.querySelectorAll<HTMLButtonElement>('[data-tick]')].map((b) => { const [course, lesson] = b.dataset.tick!.split('/') as [string, string]; return { b, course, lesson } })
  const refresh = (first = false) => {
    for (const { b, course, lesson } of all) {
      const on = readDone(course).has(lesson)
      b.setAttribute('aria-pressed', String(on)); b.title = on ? 'Mark as not done' : 'Mark as done'
      b.closest('li')!.classList.toggle('done', on)
    }
    changed(first)
  }
  all.forEach(({ b, course, lesson }) => b.addEventListener('click', () => { setDone(course, lesson, b.getAttribute('aria-pressed') !== 'true'); refresh() }))
  // The browser's back button shows the page as it was, and another tab may have changed something.
  addEventListener('pageshow', (e) => { if (e.persisted) refresh() })
  addEventListener('storage', () => refresh())
  refresh(true)
  return refresh
}
