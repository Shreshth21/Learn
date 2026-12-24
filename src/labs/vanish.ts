/** Moving 500 from Asha to Ravi, with a power switch. */
export interface World { tx: boolean; pc: number; /** What anyone else would see, and what survives. */ saved: [number, number]; /** What the open transaction has done so far. */ open: [number, number] | null; dead: boolean; undone: boolean }
export const steps = (tx: boolean) => (tx ? ['BEGIN', 'Asha − 500', 'Ravi + 500', 'COMMIT'] : ['Asha − 500', 'Ravi + 500'])
export const fresh = (tx: boolean): World => ({ tx, pc: 0, saved: [1000, 200], open: null, dead: false, undone: false })
export const total = (w: World) => { const [a, b] = w.open ?? w.saved; return a + b }
export function step(w: World): World {
  const op = steps(w.tx)[w.pc]!, n = { ...w, pc: w.pc + 1 }
  if (op === 'BEGIN') return { ...n, open: [...w.saved] }
  if (op === 'COMMIT') return { ...n, saved: w.open!, open: null }
  const [a, b] = w.open ?? w.saved, next: [number, number] = op.startsWith('Asha') ? [a - 500, b] : [a, b + 500]
  return w.tx ? { ...n, open: next } : { ...n, saved: next }
}
/** After a restart, only what was committed is left. Without BEGIN, every statement commits by itself. */
export const crash = (w: World): World => ({ ...w, open: null, dead: true, undone: w.open !== null })
