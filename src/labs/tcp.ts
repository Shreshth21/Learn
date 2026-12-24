/**
 * A small, true model of how TCP recovers lost packets, and of UDP, which doesn't.
 * Rules: every arrival is answered with "the next one I need" (RFC 9293). The third repeat of the same ACK means resend at once,
 * and an ACK that only covers part of the gap resends the next hole (RFC 5681, RFC 6582). Otherwise a clock runs out, the packet goes
 * again, and the next wait is twice as long (RFC 6298).
 * Left out: windows and speed control. Packets are numbered here; real TCP numbers bytes. Time is slowed down a lot.
 */
export type Mode = 'tcp' | 'udp'
export interface Flight { id: number; kind: 'data' | 'ack'; n: number; /** 0 at the start of its trip, 1 on arrival. */ p: number; again: boolean }
export type Event = { type: 'send' | 'arrive' | 'held' | 'ack' | 'repeat' | 'fast' | 'timeout' | 'killed' | 'again' | 'done'; n: number }
export interface Net {
  mode: Mode; total: number; t: number; flights: Flight[]; ids: number
  sent: number; /** The oldest packet nobody has confirmed. */ una: number; repeats: number; /** Seconds until the timeout, or null when nothing is waiting. */ clock: number | null; wait: number
  /** While recovering: the last packet sent before the loss was noticed. */ recover: number
  got: Set<number>; /** What the program on the other side has received so far, in this order. */ app: number[]
  timeouts: number; fasts: number; over: boolean
}
/** Seconds for a trip one way, between two sends, until a timeout, and until the very first timeout, when the sender doesn't know the distance yet. */
export const TRIP = 2.3, GAP = 0.8, WAIT = 5.2, FIRST_WAIT = 8

export const start = (mode: Mode, total = 6): Net => ({ mode, total, t: 0, flights: [], ids: 0, sent: 0, una: 1, repeats: 0, clock: null, wait: FIRST_WAIT, recover: 0, got: new Set(), app: [], timeouts: 0, fasts: 0, over: false })

const launch = (s: Net, kind: 'data' | 'ack', n: number, again = false) => { s.flights.push({ id: ++s.ids, kind, n, p: 0, again }) }

/** Move time on by dt seconds. Changes s, and returns what happened. */
export function tick(s: Net, dt: number): Event[] {
  const out: Event[] = [], say = (type: Event['type'], n: number) => out.push({ type, n })
  if (s.over) return out
  s.t += dt
  for (const f of s.flights) f.p += dt / TRIP
  const landed = s.flights.filter((f) => f.p >= 1).sort((a, b) => b.p - a.p || a.id - b.id)
  s.flights = s.flights.filter((f) => f.p < 1)

  for (const f of landed) {
    if (f.kind === 'data') {
      if (s.mode === 'udp') { s.got.add(f.n); s.app.push(f.n); say('arrive', f.n); continue }
      const isNew = !s.got.has(f.n), before = s.app.length
      s.got.add(f.n)
      while (s.got.has(s.app.length + 1)) s.app.push(s.app.length + 1)
      say(isNew && s.app.length === before ? 'held' : 'arrive', f.n)
      launch(s, 'ack', s.app.length + 1)
    } else if (f.n > s.una) {
      s.una = f.n; s.repeats = 0; s.wait = WAIT
      say('ack', f.n)
      if (s.una > s.total) { s.clock = null; continue }
      s.clock = s.una <= s.sent ? s.wait : null
      if (s.una <= s.recover) { launch(s, 'data', s.una, true); say('again', s.una) }
    } else if (f.n === s.una && s.una <= s.sent) {
      s.repeats++
      say('repeat', f.n)
      if (s.repeats === 3 && s.recover < s.una) { s.recover = s.sent; s.fasts++; launch(s, 'data', s.una, true); s.clock = s.wait; say('fast', s.una) }
    }
  }

  if (s.sent < s.total && s.t >= s.sent * GAP) {
    s.sent++
    launch(s, 'data', s.sent)
    if (s.mode === 'tcp' && s.clock === null) s.clock = s.wait
    say('send', s.sent)
  }

  if (s.clock !== null) {
    s.clock -= dt
    if (s.clock <= 0) { s.timeouts++; s.repeats = 0; s.recover = s.sent; s.wait *= 2; s.clock = s.wait; launch(s, 'data', s.una, true); say('timeout', s.una) }
  }
  if (s.mode === 'tcp' ? s.una > s.total : s.sent === s.total && !s.flights.length) { s.over = true; s.clock = null; say('done', s.app.length) }
  return out
}

/** Destroy something that's on its way. */
export function kill(s: Net, id: number): Flight | undefined {
  const f = s.flights.find((x) => x.id === id)
  s.flights = s.flights.filter((x) => x !== f)
  return f
}
