/** Four orders, and what a join does to a sum. The same tables as in the lesson. */
export const ORDERS = [{ id: 1, customer: 1, total: 500 }, { id: 2, customer: 1, total: 300 }, { id: 3, customer: 2, total: 900 }, { id: 4, customer: null, total: 200 }]
export const CUSTOMERS = [{ id: 1, name: 'Asha' }, { id: 2, name: 'Ravi' }, { id: 3, name: 'Meera' }]
export const ITEMS = [{ order: 1, item: 'book' }, { order: 1, item: 'pen' }, { order: 2, item: 'book' }, { order: 3, item: 'book' }, { order: 4, item: 'pen' }]
export interface Query { customers: boolean; items: 'no' | 'join' | 'summed' }
export interface Row { id: number; total: number; name?: string; item?: string; copy: boolean }
export function rows(q: Query): Row[] {
  let out: Row[] = ORDERS.map((o) => ({ id: o.id, total: o.total, copy: false }))
  if (q.customers) out = out.flatMap((r) => CUSTOMERS.filter((c) => c.id === ORDERS[r.id - 1]!.customer).map((c) => ({ ...r, name: c.name })))
  if (q.items === 'join') out = out.flatMap((r) => ITEMS.filter((i) => i.order === r.id).map((i, n) => ({ ...r, item: i.item, copy: n > 0 })))
  // Counted per order first, so each order meets exactly one row.
  if (q.items === 'summed') out = out.map((r) => { const n = ITEMS.filter((i) => i.order === r.id).length; return { ...r, item: `${n} ${n === 1 ? 'item' : 'items'}` } })
  return out
}
export const sum = (r: Row[]) => r.reduce((a, b) => a + b.total, 0)
export const RIGHT = ORDERS.reduce((a, b) => a + b.total, 0)
