/** Java's ThreadPoolExecutor, as far as it decides where a new task goes. Checked against a real one on Java 21. */
export const CORE = 2, MOST = 4, ROOM = 3, END = 12
export interface Pool { /** Room in the queue, or null for no limit. */ room: number | null; /** What each thread works on. null: it's idle. */ threads: (number | null)[]; waiting: number[]; next: number; refused: number[] }
export type Where = 'new' | 'idle' | 'queue' | 'extra' | 'refused'
export const fresh = (room: number | null): Pool => ({ room, threads: [], waiting: [], next: 1, refused: [] })
/** Too many waiting to go on drawing them. */
export const full = (p: Pool) => p.waiting.length >= END

/** Hand over one task: core threads first, then the queue, then more threads, then no. */
export function give(p: Pool): { pool: Pool; where: Where } {
  const n = p.next, q = { ...p, next: n + 1 }
  if (p.threads.length < CORE) return { pool: { ...q, threads: [...p.threads, n] }, where: 'new' }
  if (p.room === null || p.waiting.length < p.room) {
    const i = p.threads.indexOf(null)
    return i >= 0 ? { pool: { ...q, threads: p.threads.with(i, n) }, where: 'idle' } : { pool: { ...q, waiting: [...p.waiting, n] }, where: 'queue' }
  }
  if (p.threads.length < MOST) return { pool: { ...q, threads: [...p.threads, n] }, where: 'extra' }
  return { pool: { ...q, refused: [...p.refused, n] }, where: 'refused' }
}
export const busy = (p: Pool) => p.threads.some((t) => t !== null)
/** The task that started first is finished. Its thread takes the next one from the queue, or goes if it isn't needed. */
export function finish(p: Pool): { pool: Pool; done: number; took: number | null } {
  const done = Math.min(...p.threads.filter((t) => t !== null)), i = p.threads.indexOf(done), [took = null, ...waiting] = p.waiting
  return { pool: { ...p, waiting, threads: took === null && p.threads.length > CORE ? p.threads.filter((_, k) => k !== i) : p.threads.with(i, took) }, done, took }
}
