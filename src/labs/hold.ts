/** One page of a shop: how long each request keeps its connection, and how many requests a pool can serve with that. */
export const ASKED = 500, TRIP = 2, ROWS = 30, PAY = 300, TEN = 10
export interface Page { pool: number; /** The payment call happens while the transaction is open. */ inside: boolean; /** One more query for the name in each row. */ each: boolean }
export const queries = (p: Page) => (p.each ? 1 + ROWS : 1)
/** Milliseconds that a request keeps its connection. */
export const held = (p: Page) => queries(p) * TRIP + (p.inside ? PAY : 0)
/** Connections that are out at the same time, if everybody is served. */
export const needed = (p: Page) => Math.ceil((ASKED * held(p)) / 1000)
export const served = (p: Page) => Math.min(ASKED, Math.floor((p.pool * 1000) / held(p)))
