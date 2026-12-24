import { arrive, drop, fresh, gaps, load, repeats, SIZE, type Way, type World } from './paging'
import { play, type State, type Ui } from './play'
import { cube, note, pit } from './scene'

interface S extends State { w: World }
const begin = (way: Way, say: string): S => ({ w: fresh(way), say })
const url = (w: World) => (w.way === 'offset' || !w.pages.length ? `/orders?${w.way === 'offset' ? `offset=${w.pages.length * SIZE}&` : ''}limit=3` : `/orders?after=${w.pages.at(-1)!.at(-1)}&limit=3`)

export const ui: Ui<S> = {
  h: 308,
  start: () => begin('offset', 'Seven orders, newest first. The user looks at three at a time, and meanwhile the shop goes on.'),
  keys: ({ w }) => [
    { id: 'load', text: w.pages.length ? 'Load the next page' : 'Load page 1', off: w.pages.length > 2 }, { id: 'new', text: 'New order', tone: 'quiet', off: w.list.length > 8 }, { id: 'del', text: 'Delete newest', tone: 'quiet', off: w.list.length < 6 }, { id: 'reset', text: 'Start over', tone: 'quiet' },
    { id: 'offset', group: 'Pages by', text: 'Offset', on: w.way === 'offset' }, { id: 'cursor', group: 'Pages by', text: 'Cursor', on: w.way === 'cursor' },
  ],
  act: ({ w }, id) => {
    if (id === 'offset') return begin('offset', 'Offset: “skip 3, give me 3”. It counts from the top each time.')
    if (id === 'cursor') return begin('cursor', 'Cursor: “give me 3 after order 105”. It remembers what it saw last. Try to show an order twice.')
    if (id === 'reset') return begin(w.way, 'Seven orders again.')
    if (id === 'new') { const n = arrive(w); return { w: n, say: `Order ${w.next} comes in at the top. Everything below moves down by one.` } }
    if (id === 'del') { const n = drop(w); return { w: n, say: `Order ${w.list[0]} is deleted. Everything below moves up by one.` } }
    const n = load(w), r = repeats(n), g = w.pages.length ? gaps(n).filter((x) => !gaps(w).includes(x)) : []
    if (r.length > repeats(w).length) return { w: n, say: '', won: `Order ${r.at(-1)} is on two pages. “Skip ${w.pages.length * SIZE}” counts from the top, and the top moved while the user was reading. The code is correct, and so is each page. Only together they’re wrong.`, after: ['cursor', 'Now with a cursor'] }
    if (g.length) return { w: n, say: `Order ${g[0]} is on neither page. It moved up while the user was reading, and got skipped. Nobody will notice that one. Now show one twice.` }
    if (!w.pages.length) return { w: n, say: 'Page 1 shows the newest three. Something may happen before the user turns the page.' }
    return { w: n, say: w.way === 'cursor' ? (w.next > 108 || w.list.length < 7 ? 'The list has changed, and page 2 goes on exactly where page 1 ended.' : 'It goes on after the last order it saw.') : 'No order twice. The list stood still this time.' }
  },
  view: ({ w }) => {
    const seen = w.pages.flat(), rep = repeats(w), miss = w.pages.length > 1 ? gaps(w) : []
    return note('a', 18, 16, 'In the database') + note('b', 67, 16, 'What the user got')
      + w.list.map((x, i) => cube(`l${x}`, 11 + (i % 2) * 14, 52 + Math.floor(i / 2) * 47, x, miss.includes(x) ? 'bad' : seen.includes(x) ? 'mid' : 'srv')).join('')
      + [0, 1, 2].map((p) => pit(`p${p}`, 67, 32 + p * 70, 60, 62, w.pages[p]?.length === 0 ? 'nothing left' : `page ${p + 1}`)).join('')
      + w.pages.map((pg, p) => pg.map((x, i) => cube(`s${p}-${x}`, 62 + i * 13, 66 + p * 70, x, rep.includes(x) ? 'bad' : 'you')).join('')).join('')
      + note('u', 50, 276, w.pages.length > 2 ? 'No more pages' : `Next call: ${url(w)}`, 'mono')
  },
}
export const mount = play(ui)
