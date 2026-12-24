/** One click, a request that may be sent again, and a server that may recognise it. */
export interface Shop { orders: { id: number; key: string | null }[]; keys: boolean }
export const fresh = (keys: boolean): Shop => ({ orders: [], keys })
/** The server gets the request. It makes an order, unless it has seen this key before. */
export function handle(s: Shop, key: string | null): { shop: Shop; id: number; made: boolean } {
  const seen = s.keys && key ? s.orders.find((o) => o.key === key) : undefined
  if (seen) return { shop: s, id: seen.id, made: false }
  const id = 981 + s.orders.length
  return { shop: { ...s, orders: [...s.orders, { id, key: s.keys ? key : null }] }, id, made: true }
}
