/** Moving a site while resolvers remember its old address. Time in minutes. */
export interface Rec { ip: 'old' | 'new'; ttl: number }
export interface World { now: number; rec: Rec; caches: { ip: 'old' | 'new'; until: number }[]; changed: number | null; done: number | null }
export const DAY = 1440
/** Three resolvers that looked at different moments, so their copies run out at different times. */
export const start = (): World => ({ now: 0, rec: { ip: 'old', ttl: DAY }, caches: [180, 660, 1200].map((until) => ({ ip: 'old', until })), changed: null, done: null })
export const ttl = (w: World, ttl: number): World => ({ ...w, rec: { ...w.rec, ttl } })
export const change = (w: World): World => ({ ...w, rec: { ...w.rec, ip: 'new' }, changed: w.now })
/** People keep visiting, so a resolver asks again the moment its copy runs out. */
export function wait(w: World, min: number): World {
  const now = w.now + min
  let last = 0
  const caches = w.caches.map((c) => {
    if (c.until > now) return c
    if (c.ip !== w.rec.ip) last = Math.max(last, c.until)
    return { ip: w.rec.ip, until: c.until + (Math.floor((now - c.until) / w.rec.ttl) + 1) * w.rec.ttl }
  })
  const all = w.changed !== null && caches.every((c) => c.ip === 'new')
  return { ...w, now, caches, done: w.done ?? (all ? Math.max(0, last - w.changed!) : null) }
}
