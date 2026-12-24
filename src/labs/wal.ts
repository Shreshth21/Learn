/** Paying 50, and what is on the disk when the power goes. */
export type Mode = 'log' | 'late'
export interface World { mode: Mode; pc: number; mem: number | null; log: boolean; page: number; said: boolean; dead: boolean; replayed: boolean }
export const steps = (m: Mode) => (m === 'log' ? ['change the page', 'log to disk', 'say “committed”', 'page to disk'] : ['change the page', 'say “committed”', 'log to disk', 'page to disk'])
export const fresh = (mode: Mode): World => ({ mode, pc: 0, mem: 100, log: false, page: 100, said: false, dead: false, replayed: false })
export function step(w: World): World {
  const op = steps(w.mode)[w.pc]!, n = { ...w, pc: w.pc + 1 }
  return op.startsWith('change') ? { ...n, mem: 50 } : op.startsWith('log') ? { ...n, log: true } : op.startsWith('say') ? { ...n, said: true } : { ...n, page: 50 }
}
export const crash = (w: World): World => ({ ...w, mem: null, dead: true })
/** After a crash, the database reads the log and repeats what the table file is missing. */
export const restart = (w: World): World => { const page = w.log ? 50 : w.page; return { ...w, page, mem: page, replayed: w.log && w.page === 100 } }
