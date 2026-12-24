/** Two people, one seat. How PostgreSQL treats them at different levels. */
export type Who = 0 | 1
export type Mode = 'rc' | 'rr' | 'lock'
export interface Side { pc: number; /** What this person saw: free, or taken. */ saw: 'free' | 'taken' | null; asleep: boolean; end: 'got it' | 'sorry' | 'error' | null }
export interface World { mode: Mode; sides: [Side, Side]; /** The committed owner, how often it was sold, and who holds the row's lock. */ owner: Who | null; lock: Who | null; sold: number }
export const STEPS = ['is it free?', 'take it', 'COMMIT'] as const
const side = (): Side => ({ pc: 0, saw: null, asleep: false, end: null })
export const fresh = (mode: Mode): World => ({ mode, sides: [side(), side()], owner: null, lock: null, sold: 0 })
export const canRun = (w: World, t: Who) => !w.sides[t].asleep && w.sides[t].end === null
export const over = (w: World) => w.sides.every((s) => s.end !== null)

export function step(w: World, t: Who): World {
  const n: World = { ...w, sides: [{ ...w.sides[0] }, { ...w.sides[1] }] }, me = n.sides[t], o = (1 - t) as Who
  const look = (x: Who) => { const s = n.sides[x]; s.saw = n.owner === null ? 'free' : 'taken'; s.pc = 1; if (s.saw === 'taken') { s.end = 'sorry'; if (n.lock === x) n.lock = null } }
  if (me.pc === 0) {
    // FOR UPDATE takes the row's lock while reading, so the second reader has to wait.
    if (w.mode === 'lock') { if (w.lock === o) { me.asleep = true; return n } n.lock = t }
    look(t)
    return n
  }
  if (me.pc === 1) {
    if (w.lock === o) { me.asleep = true; return n }
    // At repeatable read, you may not change a row that somebody else changed after your snapshot.
    if (w.mode === 'rr' && w.owner !== null) { me.end = 'error'; return n }
    n.lock = t; me.pc = 2
    return n
  }
  n.owner = t; n.sold++; n.lock = null; me.end = 'got it'; me.pc = 3
  const b = n.sides[o]
  if (b.asleep) {
    b.asleep = false
    if (b.pc === 0) { n.lock = o; look(o) } else if (w.mode === 'rr') b.end = 'error'
    // At read committed, the update simply goes on with the new version of the row.
    else { n.lock = o; b.pc = 2 }
  }
  return n
}
