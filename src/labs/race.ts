/**
 * Two threads, one counter, and you decide who runs next. Each thread adds one: read, add, write. With the lock on, lock and unlock go around that.
 * A thread that finds the lock taken goes to sleep. Unlocking hands the lock to the sleeper.
 */
export type Op = 'lock' | 'read' | 'add' | 'write' | 'unlock'
export type Who = 0 | 1
export interface Thread { pc: number; /** The thread's own copy of the number. */ has: number | null; asleep: boolean }
export interface Move { who: Who; op: Op; /** Tried the lock and had to wait. */ blocked: boolean }
export interface Race { locked: boolean; count: number; owner: Who | null; threads: [Thread, Thread]; moves: Move[] }
export const FROM = 5

export const program = (locked: boolean): Op[] => (locked ? ['lock', 'read', 'add', 'write', 'unlock'] : ['read', 'add', 'write'])
export const fresh = (locked: boolean): Race => ({ locked, count: FROM, owner: null, threads: [{ pc: 0, has: null, asleep: false }, { pc: 0, has: null, asleep: false }], moves: [] })
export const nextOp = (s: Race, who: Who): Op | undefined => program(s.locked)[s.threads[who].pc]
export const canRun = (s: Race, who: Who) => !!nextOp(s, who) && !s.threads[who].asleep
export const over = (s: Race) => !nextOp(s, 0) && !nextOp(s, 1)

/** Let one thread do one step. Returns the new state; the old one is untouched. */
export function step(s: Race, who: Who): Race {
  if (!canRun(s, who)) return s
  const op = nextOp(s, who)!, n: Race = { ...s, threads: [{ ...s.threads[0] }, { ...s.threads[1] }], moves: [...s.moves] }
  const me = n.threads[who], other = (1 - who) as Who, blocked = op === 'lock' && s.owner !== null
  n.moves.push({ who, op, blocked })
  if (blocked) { me.asleep = true; return n }
  if (op === 'lock') n.owner = who
  if (op === 'read') me.has = n.count
  if (op === 'add') me.has = me.has! + 1
  if (op === 'write') n.count = me.has!
  if (op === 'unlock') { n.owner = null; if (n.threads[other].asleep) { n.threads[other].asleep = false; n.threads[other].pc++; n.owner = other } }
  me.pc++
  return n
}

/** Every order the scheduler could pick, counted by the final number: { 6: 18, 7: 2 }. */
export function outcomes(locked: boolean): Record<number, number> {
  const out: Record<number, number> = {}
  const go = (s: Race) => { if (over(s)) { out[s.count] = (out[s.count] ?? 0) + 1; return } for (const w of [0, 1] as Who[]) if (canRun(s, w)) go(step(s, w)) }
  go(fresh(locked))
  return out
}
