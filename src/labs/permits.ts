/** A semaphore with three permits in front of three rooms. A permit is in the tray, in a room, or gone. */
export const ROOMS = 3
export type At = number | 'tray' | 'gone'
export interface Hall { permits: At[]; rooms: (number | null)[]; queue: number[]; next: number }
export const open = (): Hall => ({ permits: Array(ROOMS).fill('tray'), rooms: Array(ROOMS).fill(null), queue: [], next: 1 })
export const free = (h: Hall) => h.permits.filter((p) => p === 'tray').length
export const lost = (h: Hall) => h.permits.filter((p) => p === 'gone').length
export const inside = (h: Hall) => h.rooms.filter((r) => r !== null).length

/** acquire(): take a permit and go in, or join the queue. The thread never looks at the rooms. */
export function arrive(h: Hall): Hall {
  const t = h.next, p = h.permits.indexOf('tray')
  if (p < 0) return { ...h, queue: [...h.queue, t], next: t + 1 }
  const r = h.rooms.indexOf(null)
  return { ...h, permits: h.permits.with(p, r), rooms: h.rooms.with(r, t), next: t + 1 }
}
/** The thread that came first leaves. With release() its permit goes to the first in the queue, or back to the tray. Without it, the permit is gone. */
export function leave(h: Hall, release: boolean): Hall {
  const t = Math.min(...h.rooms.filter((x) => x !== null)), r = h.rooms.indexOf(t), p = h.permits.indexOf(r)
  if (r < 0) return h
  if (!release) return { ...h, permits: h.permits.with(p, 'gone'), rooms: h.rooms.with(r, null) }
  const [first, ...rest] = h.queue
  return first === undefined ? { ...h, permits: h.permits.with(p, 'tray'), rooms: h.rooms.with(r, null) } : { ...h, rooms: h.rooms.with(r, first), queue: rest }
}
/** Someone waits although nobody is inside, and nobody ever will be. */
export const stuck = (h: Hall) => h.queue.length > 0 && inside(h) === 0 && free(h) === 0
