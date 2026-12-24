import { RIGHT, rows, sum, type Query } from './fanout'
import { play, type State, type Ui } from './play'
import { put, table, type Cell } from './scene'

interface S extends State { q: Query }
const money = (n: number) => n.toLocaleString('en-US')
const sql = (q: Query) => `<b>SELECT</b> sum(o.total) <b>FROM</b> orders o${q.customers ? '\n<b>JOIN</b> customers c <b>ON</b> c.id = o.customer_id' : ''}${q.items === 'join' ? '\n<b>JOIN</b> items i <b>ON</b> i.order_id = o.id' : q.items === 'summed' ? '\n<b>JOIN</b> (<b>SELECT</b> order_id, count(*) <b>FROM</b> items\n      <b>GROUP BY</b> order_id) i <b>ON</b> …' : ''}`

export const ui: Ui<S> = {
  h: 392,
  start: () => ({ q: { customers: false, items: 'no' }, say: 'Four orders, 1,900 in total. That’s right. Now bring in more tables, as every report does.' }),
  keys: ({ q }) => [
    { id: 'c0', group: 'Customers', text: 'No customers', on: !q.customers }, { id: 'c1', group: 'Customers', text: 'JOIN customers', on: q.customers },
    { id: 'i0', group: 'Items', text: 'No items', on: q.items === 'no' }, { id: 'i1', group: 'Items', text: 'JOIN items', on: q.items === 'join' }, { id: 'i2', group: 'Items', text: 'Count first', on: q.items === 'summed' },
  ],
  act: (s, id) => {
    const q: Query = { customers: id[0] === 'c' ? id === 'c1' : s.q.customers, items: id[0] === 'i' ? (['no', 'join', 'summed'] as const)[+id[1]!]! : s.q.items }, r = rows(q), t = sum(r)
    if (t > RIGHT) return { q, say: '', won: `${money(t)}, and it should be ${money(RIGHT)}. Order 1 has two items, so the join repeats its row, and its 500 counts twice. The query is valid and the number looks fine. ${q.customers ? 'And order 4 is missing, because it has no customer. Two mistakes in one number.' : 'Nothing would ever tell you.'}`, after: ['i2', 'Now count the items first'] }
    if (q.customers) return { q, say: `${money(t)}. Now it’s too low: order 4 has no customer, so the join dropped it. Can you make it too high?` }
    return { q, say: q.items === 'summed' ? '1,900 again. The items were counted per order first, so each order meets exactly one row and nothing repeats.' : '1,900. Right.' }
  },
  view: ({ q }) => {
    const r = rows(q), t = sum(r)
    return put('sql', 50, 10, `<pre>${sql(q)}</pre>`, 'sql top', 91)
      + table('t', 50, 112, 88, `The rows that sum() adds up: ${r.length}`, ['order', 'total', ...(q.customers ? ['customer'] : []), ...(q.items !== 'no' ? ['items'] : [])], r.map((x) => { const tone = x.copy ? 'bad' : '', c = (v: string | number): Cell => (tone ? [v, tone] : v); return [c(x.id), c(x.total), ...(q.customers ? [c(x.name!)] : []), ...(q.items !== 'no' ? [c(x.item!)] : [])] }))
      + put('s', 50, 346, `<b>${money(t)}</b> ${t === RIGHT ? 'correct' : t > RIGHT ? 'too high' : 'too low'}`, `note result top ${t === RIGHT ? 'good' : 'bad'}`)
  },
}
export const mount = play(ui)
