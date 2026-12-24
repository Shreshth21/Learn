import { ASKED, held, needed, PAY, queries, served, TEN, TRIP, type Page } from './hold'
import { play, type State, type Ui } from './play'
import { cube, meter, pit, put } from './scene'

interface S extends State { p: Page }
const MAX = 380

const tell = (p: Page): S => {
  const got = served(p), all = got === ASKED, need = needed(p)
  if (all && p.pool <= TEN) return { p, say: '', won: `Each request keeps its connection for ${held(p)} ms now, not ${held({ ...p, inside: true, each: true })}. So the same ten connections serve everyone, and hardly one of them is busy. A pool is rarely too small. It’s kept waiting.`, after: ['in', 'Put the payment back inside'] }
  if (all) return { p, say: `Everyone is served, but with ${p.pool} connections, and every copy of your app takes that many from the database. It can be done with ten.` }
  if (p.inside && !p.each) return { p, say: `One query now. But the connection still waits ${PAY} ms for the payment service, and does nothing in that time. ${need} would be needed.` }
  if (!p.inside) return { p, say: `The payment no longer holds a connection. What’s left is ${queries(p)} trips to the database for one page. ${need} would be needed.` }
  return { p, say: p.pool > TEN ? `${p.pool} connections, and still only ${got} of ${ASKED}. You’d need ${need}, and PostgreSQL allows 100 by default.` : `${got} of ${ASKED} are served. The others wait for a connection, although the database has almost nothing to do.` }
}

export const ui: Ui<S> = {
  h: 300,
  start: () => ({ p: { pool: TEN, inside: true, each: true }, say: `${ASKED} people a second want to pay. All ten connections are out, and most of them just wait for the payment service.` }),
  dials: ({ p }) => [{ id: 'pool', label: 'Pool', min: 5, max: 40, step: 5, value: p.pool, text: `${p.pool} connections` }],
  keys: ({ p }) => [
    { id: 'in', group: 'The payment call', text: 'Pay inside the transaction', on: p.inside }, { id: 'out', group: 'The payment call', text: 'Pay outside of it', on: !p.inside },
    { id: 'each', group: 'The names of the customers', text: 'A query for each row', on: p.each }, { id: 'join', group: 'The names of the customers', text: 'One query with a join', on: !p.each },
  ],
  act: ({ p }, id, v) => tell({ pool: id === 'pool' ? v! : p.pool, inside: id === 'in' ? true : id === 'out' ? false : p.inside, each: id === 'each' ? true : id === 'join' ? false : p.each }),
  view: ({ p }) => {
    const ms = held(p), q = queries(p) * TRIP, out = Math.min(p.pool, needed(p)), idle = p.inside ? Math.round((out * PAY) / ms) : 0, got = served(p), cols = 10
    return put('bar', 50, 6, `<p><b>${ms} ms</b> one request keeps its connection</p><div><i class="k-dns" style="width:${(q / MAX) * 100}%">${q > 40 ? 'queries' : ''}</i>${p.inside ? `<i class="k-bad" style="width:${(PAY / MAX) * 100}%">waits for the payment</i>` : ''}</div>`, 'timebar top', 93)
      + pit('pit', 50, 88, 93, 130, `Pool: ${idle ? `${idle} wait for the payment, ` : ''}${out - idle} at work, ${p.pool - out} free`)
      + Array.from({ length: p.pool }, (_, i) => cube(`c${i}`, 50 + ((i % cols) - (cols - 1) / 2) * 8.6, 129 + Math.floor(i / cols) * 24, '', i < idle ? 'bad' : i < out ? 'dns' : 'mid', `xs${i < out ? '' : ' ghost'}`)).join('')
      + meter('m', 50, 240, 93, got / ASKED, got === ASKED ? 'srv' : 'bad', 'Served each second', `${got} of ${ASKED}`)
  },
}
export const mount = play(ui)
