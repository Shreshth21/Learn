/** A reader and a writer, a cache and a database. Each step is one message. */
export type Who = 'reader' | 'writer'
export interface World { dbFirst: boolean; r: number; w: number; db: number; cache: number | null; /** What the reader holds in its hand. */ hand: number | null; hit: boolean }
export const OLD = 500, NEW = 400
export const readerSteps = ['ask the cache', 'read the database', 'keep a copy']
export const writerSteps = (dbFirst: boolean) => (dbFirst ? ['change the price', 'delete the copy'] : ['delete the copy', 'change the price'])
export const fresh = (dbFirst: boolean): World => ({ dbFirst, r: 0, w: 0, db: OLD, cache: null, hand: null, hit: false })
export const canRun = (s: World, who: Who) => (who === 'reader' ? s.r < 3 : s.w < 2)
export const over = (s: World) => s.r >= 3 && s.w >= 2
export function step(s: World, who: Who): World {
  if (who === 'writer') { const op = writerSteps(s.dbFirst)[s.w]!, n = { ...s, w: s.w + 1 }; return op.startsWith('change') ? { ...n, db: NEW } : { ...n, cache: null } }
  if (s.r === 0) return s.cache === null ? { ...s, r: 1 } : { ...s, r: 3, hand: s.cache, hit: true }
  if (s.r === 1) return { ...s, r: 2, hand: s.db }
  return { ...s, r: 3, cache: s.hand }
}
/** Both are finished, and the copy is older than the database. Nobody will correct it. */
export const wrong = (s: World) => over(s) && s.cache !== null && s.cache !== s.db
/** Every order there is, and how it ends. */
export function outcomes(dbFirst: boolean): { all: number; wrong: number } {
  const go = (s: World): { all: number; wrong: number } => (over(s) ? { all: 1, wrong: +wrong(s) } : (['reader', 'writer'] as Who[]).filter((x) => canRun(s, x)).map((x) => go(step(s, x))).reduce((a, b) => ({ all: a.all + b.all, wrong: a.wrong + b.wrong })))
  return go(fresh(dbFirst))
}
