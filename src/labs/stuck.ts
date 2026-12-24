/** Two threads that each need two locks. A step that finds its lock taken puts the thread to sleep. */
export type Who = 0 | 1
export interface World { same: boolean; pc: [number, number]; asleep: [boolean, boolean]; /** Who has Asha's lock, and who has Ravi's. */ owner: [Who | null, Who | null] }
export const ORDER = (same: boolean): [[0 | 1, 0 | 1], [0 | 1, 0 | 1]] => [[0, 1], same ? [0, 1] : [1, 0]]
export const LEN = 4
export const fresh = (same: boolean): World => ({ same, pc: [0, 0], asleep: [false, false], owner: [null, null] })
export const canRun = (w: World, t: Who) => !w.asleep[t] && w.pc[t] < LEN
export const stuck = (w: World) => w.asleep[0] && w.asleep[1]
export const over = (w: World) => w.pc[0] >= LEN && w.pc[1] >= LEN
export function step(w: World, t: Who): World {
  const n: World = { ...w, pc: [...w.pc], asleep: [...w.asleep], owner: [...w.owner] }, pc = w.pc[t], o = (1 - t) as Who
  if (pc < 2) { const l = ORDER(w.same)[t][pc]!; if (w.owner[l] !== null) n.asleep[t] = true; else { n.owner[l] = t; n.pc[t]++ } return n }
  n.pc[t]++
  if (pc === 3) {
    n.owner = n.owner.map((x) => (x === t ? null : x)) as World['owner']
    if (n.asleep[o]) { n.asleep[o] = false; n.owner[ORDER(w.same)[o][n.pc[o]]!] = o; n.pc[o]++ }
  }
  return n
}
