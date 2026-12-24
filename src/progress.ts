/** What you've done, remembered on this device only: finished lessons of each course, solved labs, and answers you've rated. */
export const LABS_KEY = 'learn:labs', CHECKS_KEY = 'learn:checks'
const key = (course: string) => `${course}:done`
export function readDone(course: string): Set<string> {
  try { return new Set(JSON.parse(localStorage.getItem(key(course)) ?? '[]') as string[]) } catch { return new Set() }
}
export function saveDone(course: string, done: Set<string>) {
  try { localStorage.setItem(key(course), JSON.stringify([...done])) } catch { /* private mode: progress just isn't remembered */ }
}
/** Mark one lesson as done, or take that back. */
export function setDone(course: string, lesson: string, on: boolean) {
  const done = readDone(course)
  if (on) done.add(lesson); else done.delete(lesson)
  saveDone(course, done)
}

const stored = (is: (k: string) => boolean) => { try { return Object.keys(localStorage).filter(is) } catch { return [] } }
const size = (k: string) => { try { const v: unknown = JSON.parse(localStorage.getItem(k) ?? '[]'); return Object.keys(v as object).length } catch { return 0 } }
const isDone = (k: string) => k.endsWith(':done')
/** Left behind by an old mistake: nine lessons were saved under this name, without saying which. */
const LOST = 'undefined:done'
/** How much there is to lose. */
export const progress = () => ({ lessons: stored((k) => isDone(k) && k !== LOST).reduce((n, k) => n + size(k), 0), labs: size(LABS_KEY), answers: size(CHECKS_KEY) })
/** Forget all of it. Which route you've chosen is a setting, so that stays. */
export function reset() { stored((k) => isDone(k) || k === LABS_KEY || k === CHECKS_KEY).forEach((k) => localStorage.removeItem(k)) }
