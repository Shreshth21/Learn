/** A worker takes orders from a log and lowers the stock. It can crash after any step. */
export type Mode = 'work' | 'mark' | 'ids'
export const LOG = [981, 982, 983], START = 10
export interface World { mode: Mode; pc: number; /** Where the bookmark is: the next message after a restart. */ mark: number; /** The message in hand. */ at: number; stock: number; done: number[]; ids: number[]; crashed: boolean; skipped: boolean }
export const steps = (m: Mode) => (m === 'mark' ? ['read', 'move the bookmark', 'stock − 1'] : m === 'work' ? ['read', 'stock − 1', 'move the bookmark'] : ['read', 'stock − 1, note id', 'move the bookmark'])
export const fresh = (mode: Mode): World => ({ mode, pc: 0, mark: 0, at: 0, stock: START, done: [], ids: [], crashed: false, skipped: false })
export const finished = (w: World) => w.pc === 0 && w.mark >= LOG.length && !w.crashed
export function step(w: World): World {
  const op = steps(w.mode)[w.pc]!, id = LOG[w.at]!, last = w.pc === 2, n = { ...w, pc: last ? 0 : w.pc + 1, at: last ? w.at + 1 : w.at, skipped: false }
  if (op === 'read') return n
  if (op.startsWith('move')) return { ...n, mark: w.at + 1 }
  // The id is saved in the same transaction as the stock, so there's never one without the other.
  if (w.mode === 'ids' && w.ids.includes(id)) return { ...n, skipped: true }
  return { ...n, stock: w.stock - 1, done: [...w.done, id], ids: w.mode === 'ids' ? [...w.ids, id] : w.ids }
}
export const crash = (w: World): World => ({ ...w, crashed: true })
/** Back up: it forgets what it was doing, and goes on from the bookmark. */
export const restart = (w: World): World => ({ ...w, crashed: false, pc: 0, at: w.mark, skipped: false })
export const twice = (w: World) => w.done.filter((x, i) => w.done.indexOf(x) !== i)
export const lost = (w: World) => LOG.slice(0, w.mark).filter((x, i) => !w.done.includes(x) && !(w.at === i && w.pc > 0 && !w.crashed))
