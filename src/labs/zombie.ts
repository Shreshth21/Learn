/** A parent process and its child. You're the scheduler. */
export type Kid = 'none' | 'running' | 'zombie' | 'gone'
export interface World { asks: boolean; pc: number; parent: 'running' | 'sleeping' | 'gone'; kid: Kid; kidPc: number; /** PID 1 has taken the child over. */ adopted: boolean }
export const parentSteps = (asks: boolean) => ['fork()', 'work', asks ? 'wait()' : 'work', 'exit()'] as const
export const kidSteps = ['work', 'exit()'] as const
export const fresh = (asks: boolean): World => ({ asks, pc: 0, parent: 'running', kid: 'none', kidPc: 0, adopted: false })
export const canParent = (w: World) => w.parent === 'running'
export const canKid = (w: World) => w.kid === 'running'

export function runParent(w: World): World {
  const op = parentSteps(w.asks)[w.pc]
  if (op === 'fork()') return { ...w, pc: 1, kid: 'running' }
  if (op === 'wait()') return w.kid === 'zombie' ? { ...w, pc: w.pc + 1, kid: 'gone' } : w.kid === 'gone' ? { ...w, pc: w.pc + 1 } : { ...w, parent: 'sleeping' }
  // When a parent ends, process 1 adopts what it leaves behind, and collects the finished ones.
  if (op === 'exit()') return { ...w, pc: 4, parent: 'gone', adopted: w.kid === 'running' || w.kid === 'zombie', kid: w.kid === 'zombie' ? 'gone' : w.kid }
  return { ...w, pc: w.pc + 1 }
}
export function runKid(w: World): World {
  if (kidSteps[w.kidPc] === 'work') return { ...w, kidPc: 1 }
  if (w.adopted) return { ...w, kidPc: 2, kid: 'gone' }
  if (w.parent === 'sleeping') return { ...w, kidPc: 2, kid: 'gone', parent: 'running', pc: w.pc + 1 }
  return { ...w, kidPc: 2, kid: 'zombie' }
}
