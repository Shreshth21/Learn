/** Loading a page: what each step costs. Times in milliseconds. */
export type Copy = 'none' | 'ask' | 'fresh'
export interface Trip { what: 'dns' | 'tcp' | 'tls' | 'get'; ms: number }
/** Fixed for this lab: the DNS lookup goes to a resolver near you, and the server needs time to build the page. */
export const DNS = 40, BUILD = 60

export function trips(rtt: number, known: boolean, open: boolean, copy: Copy): Trip[] {
  if (copy === 'fresh') return []
  const out: Trip[] = []
  if (!open) { if (!known) out.push({ what: 'dns', ms: DNS }); out.push({ what: 'tcp', ms: rtt }, { what: 'tls', ms: rtt }) }
  // A check of a copy still goes all the way there and back, but nothing has to be built.
  out.push({ what: 'get', ms: rtt + (copy === 'ask' ? 0 : BUILD) })
  return out
}
export const total = (t: Trip[]) => t.reduce((a, b) => a + b.ms, 0)
