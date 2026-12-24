/** A login, a stolen copy of it, and a log-out. Time in minutes. */
export type Kind = 'session' | 'jwt'
export const LIFE = 15
export interface World { kind: Kind; now: number; out: boolean }
export const fresh = (kind: Kind): World => ({ kind, now: 0, out: false })
/** What the API answers to someone who sends the copy. */
export function ask(w: World): { ok: boolean; why: 'row' | 'no row' | 'signature' | 'expired' } {
  // A session is looked up. A token is only checked: is the signature right, and is there time left?
  if (w.kind === 'session') return w.out ? { ok: false, why: 'no row' } : { ok: true, why: 'row' }
  return w.now < LIFE ? { ok: true, why: 'signature' } : { ok: false, why: 'expired' }
}
