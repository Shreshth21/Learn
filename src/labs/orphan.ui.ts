import { fresh, insert, orphans, remove, setKey, type World } from './orphan'
import { play, type State, type Ui } from './play'
import { chip, note, table, wires } from './scene'

interface S extends State { w: World; error: string | null }
const NAME: Record<number, string> = { 1: 'Asha', 2: 'Ravi' }

export const ui: Ui<S> = {
  h: 296,
  start: () => ({ w: fresh(), error: null, say: 'orders.customer_id is a foreign key. It has to point to a customer that exists.' }),
  keys: ({ w }) => [
    { id: 'i1', text: 'Order for 1', off: w.orders.length > 3 }, { id: 'i99', text: 'Order for 99', off: w.orders.length > 3 }, { id: 'del', text: 'Delete Asha', tone: 'quiet', off: !w.customers.includes(1) },
    { id: 'on', group: 'Foreign key', text: 'Foreign key on', on: w.fk }, { id: 'off', group: 'Foreign key', text: 'Foreign key off', on: !w.fk }, { id: 'reset', text: 'Start over', tone: 'quiet' },
  ],
  act: (s, id) => {
    if (id === 'reset') return ui.start()
    const r = id === 'i1' ? insert(s.w, 1) : id === 'i99' ? insert(s.w, 99) : id === 'del' ? remove(s.w, 1) : setKey(s.w, id === 'on'), n: S = { w: r.world, error: r.error, say: '' }, bad = orphans(r.world)
    if (r.error) return { ...n, say: id === 'on' ? 'Too late. The database checks what’s already there, and won’t promise something that isn’t true. First you have to clean up.' : id === 'del' ? 'Refused. Asha still has an order, and it would point to nobody.' : 'Refused. There is no customer 99.' }
    if (id === 'off') return { ...n, say: 'The rule is gone. From now on, the database believes whatever you tell it.' }
    if (id === 'on') return { ...n, say: 'The rule is back, and the rows that are there keep to it.' }
    if (bad.length && bad.length > orphans(s.w).length) return { ...n, won: `${id === 'del' ? 'Asha is gone and her orders are still there.' : 'Order saved, for a customer who doesn’t exist.'} No error, no warning. Without the key, the only thing between you and rows like this is every line of code that will ever touch the table.`, after: ['on', 'Switch the key back on'] }
    return { ...n, say: id === 'del' ? 'Asha had no orders, so she can go.' : r.world.customers.includes(1) ? 'Saved. Customer 1 is Asha, so all is well.' : 'Saved.' }
  },
  view: ({ w, error }) => wires(296, w.orders.map((o, i) => [44, 65 + i * 35, 56, w.customers.includes(o.who) ? 65 + w.customers.indexOf(o.who) * 35 : 142, w.customers.includes(o.who) ? 'lock' : 'bad'] as [number, number, number, number, string]))
    + table('o', 24, 8, 40, 'orders', ['id', 'customer_id'], w.orders.map((o) => (w.customers.includes(o.who) ? [o.id, o.who] : [[o.id, 'bad'], [o.who, 'bad']])))
    + table('c', 76, 8, 40, 'customers', ['id', 'name'], w.customers.map((c) => [[c, 'srv'], [NAME[c]!, 'srv']]))
    + (orphans(w).length ? chip('q', 76, 142, 'nobody', 'bad') : '')
    + note('k', 50, 214, w.fk ? 'The database checks every arrow' : 'Nobody checks the arrows', w.fk ? 'good' : 'bad')
    + (error ? note('e', 50, 258, `ERROR: ${error}`, 'bad', 88) : ''),
}
export const mount = play(ui)
