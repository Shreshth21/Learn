/** A search box, and a query that is glued together from it. A small reader for exactly this kind of query decides what comes back. */
export interface Row { id: number; owner: string; status: string }
export const ME = 'asha', LONGEST = 5
export const ORDERS: Row[] = [{ id: 1040, owner: 'asha', status: 'paid' }, { id: 1041, owner: 'ravi', status: 'paid' }, { id: 1042, owner: 'asha', status: 'paid' }, { id: 1043, owner: 'meera', status: 'open' }]
export const PIECES = { paid: 'paid', quote: '\'', or: ' OR 1=1', dash: ' --' } as const
export type Piece = keyof typeof PIECES
export const typed = (parts: Piece[]) => parts.map((p) => PIECES[p]).join('')
export const where = (input: string) => `owner = '${ME}' AND status = '${input}'`

type Token = { kind: 'text' | 'number' | 'name'; is: string } | { kind: '=' | 'AND' | 'OR' }
/** Cut a condition into its parts, as a database does. null: there's a quote that is never closed, or a number runs into a word. */
export function tokens(sql: string): Token[] | null {
  const out: Token[] = []
  for (let i = 0; i < sql.length;) {
    const rest = sql.slice(i), m = /^(\s+|--.*|=|'(?:[^']|'')*'|\d+(?![\w'])|[a-z_]+)/i.exec(rest)
    if (!m) return null
    const t = m[0]!
    i += t.length
    if (/^(\s|--)/.test(t)) continue
    out.push(t === '=' ? { kind: '=' } : t[0] === '\'' ? { kind: 'text', is: t.slice(1, -1).replaceAll('\'\'', '\'') } : /^\d/.test(t) ? { kind: 'number', is: t } : /^(and|or)$/i.test(t) ? { kind: t.toUpperCase() as 'AND' | 'OR' } : { kind: 'name', is: t })
  }
  return out
}
/** The rows that fit. null: the database doesn't understand the query. AND binds tighter than OR. */
export function search(sql: string): Row[] | null {
  const ts = tokens(sql)
  if (!ts) return null
  let i = 0
  const value = (): ((r: Row) => string) | null => { const t = ts[i++]; return !t || !('is' in t) ? null : t.kind !== 'name' ? () => t.is : t.is in ORDERS[0]! ? (r) => String(r[t.is as keyof Row]) : null }
  const any: ((r: Row) => boolean)[][] = [[]]
  for (;;) {
    const a = value(); if (!a || ts[i++]?.kind !== '=') return null
    const b = value(); if (!b) return null
    any.at(-1)!.push((r) => a(r) === b(r))
    const next = ts[i++]
    if (!next) break
    if (next.kind === 'OR') any.push([]); else if (next.kind !== 'AND') return null
  }
  return ORDERS.filter((r) => any.some((all) => all.every((f) => f(r))))
}
/** What the server gets back: glued into the query, or sent next to it as a value. */
export const ask = (parts: Piece[], glued: boolean) => (glued ? search(where(typed(parts))) : ORDERS.filter((r) => r.owner === ME && r.status === typed(parts)))
export const foreign = (rows: Row[] | null) => (rows ?? []).filter((r) => r.owner !== ME)
