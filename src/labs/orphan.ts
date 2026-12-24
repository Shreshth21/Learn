/** Two tables and a foreign key you can switch off. */
export interface World { fk: boolean; customers: number[]; orders: { id: number; who: number }[] }
export const fresh = (): World => ({ fk: true, customers: [1, 2], orders: [{ id: 1, who: 1 }] })
export const orphans = (w: World) => w.orders.filter((o) => !w.customers.includes(o.who))
type Result = { world: World; error: string | null }
const no = (world: World, error: string): Result => ({ world, error })
export const insert = (w: World, who: number): Result => (w.fk && !w.customers.includes(who) ? no(w, `Key (customer_id)=(${who}) is not present in table “customers”.`) : { world: { ...w, orders: [...w.orders, { id: w.orders.length + 1, who }] }, error: null })
export const remove = (w: World, who: number): Result => (w.fk && w.orders.some((o) => o.who === who) ? no(w, `Key (id)=(${who}) is still referenced from table “orders”.`) : { world: { ...w, customers: w.customers.filter((c) => c !== who) }, error: null })
/** Adding the rule checks the rows that are already there. */
export const setKey = (w: World, on: boolean): Result => { const bad = orphans(w)[0]; return on && bad ? no(w, `Key (customer_id)=(${bad.who}) is not present in table “customers”.`) : { world: { ...w, fk: on }, error: null } }
