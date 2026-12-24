/** Two servers, a lock that runs out after a while, and a price list that only the owner of the lock may write. */
export type Who = 0 | 1
export interface Server { pc: 0 | 1 | 2; /** The number that came with the lock. */ token: number | null; end: 'wrote' | 'refused' | null }
export interface World { /** The storage compares numbers and refuses older ones. */ checks: boolean; servers: [Server, Server]; lock: Who | null; last: number; /** Whose prices are stored, and with which number. */ store: { by: Who; token: number } | null; /** New prices were replaced by older ones. */ spoiled: boolean }
const server = (): Server => ({ pc: 0, token: null, end: null })
export const fresh = (checks: boolean): World => ({ checks, servers: [server(), server()], lock: null, last: 32, store: null, spoiled: false })
export const canRun = (w: World, t: Who) => w.servers[t].pc < 2 && !(w.servers[t].pc === 0 && w.lock !== null)

/** Take the lock if it's free, or write. A server never notices that its time is up. */
export function step(w: World, t: Who): World {
  const servers: [Server, Server] = [{ ...w.servers[0] }, { ...w.servers[1] }], me = servers[t], n: World = { ...w, servers }
  if (me.pc === 0) { n.last = w.last + 1; n.lock = t; me.token = n.last; me.pc = 1; return n }
  me.pc = 2
  if (w.lock === t) n.lock = null
  if (w.checks && w.store && w.store.token > me.token!) { me.end = 'refused'; return n }
  if (w.store && w.store.token > me.token!) n.spoiled = true
  me.end = 'wrote'; n.store = { by: t, token: me.token! }
  return n
}
/** Thirty seconds go by, and nobody has renewed the lock. */
export const expire = (w: World): World => ({ ...w, lock: null })
