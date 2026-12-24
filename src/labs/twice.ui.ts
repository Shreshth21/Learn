import { play, type State, type Ui } from './play'
import { note, put, table, wires } from './scene'
import { cities, editOwn, editRow, fresh, WHO, type World } from './twice'

interface S extends State { w: World }
const N = ['Asha', 'Ravi'] as const

export const ui: Ui<S> = {
  h: 306,
  start: () => ({ w: fresh(false), say: 'Asha moves to Delhi. Press a city in the table to change it.' }),
  keys: ({ w }) => [{ id: 'messy', group: 'Design', text: 'One table', on: !w.split }, { id: 'split', group: 'Design', text: 'Two tables', on: w.split }, { id: 'reset', text: 'Start over', tone: 'quiet' }],
  act: ({ w }, id) => {
    if (id === 'messy') return { w: fresh(false), say: 'Everything in one table. Each order repeats the city.' }
    if (id === 'split') return { w: fresh(true), say: 'The city now belongs to the customer, and stands there once. Move Asha again, and try to get two answers.' }
    if (id === 'reset') return { w: fresh(w.split), say: 'Press a city to change it.' }
    if (id.startsWith('o')) { const who = N[+id.slice(1)]!, n = editOwn(w, who); return { w: n, say: `One change, and every order of ${who} agrees. There’s no second copy to forget.` } }
    const i = +id.slice(1), n = editRow(w, i), who = WHO[i]!, c = cities(n, who)
    if (c.length > 1) return { w: n, say: '', won: `Where does ${who} live? The table says ${c.join(' and ')}, and the database can’t know which is right. Nothing failed. The same fact was written down twice, and only one copy changed.`, after: ['split', 'Now with two tables'] }
    return { w: n, say: who === 'Ravi' ? 'Ravi only has one order, so there’s only one copy. No contradiction yet.' : 'Now both rows say the same again. You had to remember both.' }
  },
  view: ({ w }) => (w.split
    ? wires(300, WHO.map((x, i) => [42, 71 + i * 35, 54, 71 + N.indexOf(x) * 47, 'lock'] as [number, number, number, number, string]))
      + table('a', 23, 10, 38, 'orders', ['order', 'cust'], WHO.map((x, i) => [i + 1, x === 'Asha' ? 7 : 8])) + table('b', 74, 10, 45, 'customers', ['id', 'name', 'city'], N.map((x, i) => [7 + i, x, [w.own[x], 'srv', `o${i}`, `Change the city of ${x}, now ${w.own[x]}`]]))
    : table('m', 50, 10, 88, 'orders', ['order', 'customer', 'city'], WHO.map((x, i) => [i + 1, x, [w.rows[i]!, cities(w, x).length > 1 ? 'bad' : 'srv', `r${i}`, `Change the city in order ${i + 1}, now ${w.rows[i]}`]])))
    + note('q', 50, 218, 'Where does everyone live?')
    + N.map((x, i) => { const c = cities(w, x); return put(`c${i}`, 50, 236 + i * 31, `${x}: <b>${c.join(' or ')}</b>${c.length > 1 ? '?' : ''}`, `note result top${c.length > 1 ? ' bad' : ''}`) }).join(''),
}
export const mount = play(ui)
