import { cheaper, count, index, pages, PAGES, ROWS, scan } from './planner'
import { play, type State, type Ui } from './play'
import { meter, note, pit, put } from './scene'

interface S extends State { d: number; sorted: boolean }
const f = (n: number) => Math.round(n).toLocaleString('en-US'), pct = (n: number) => { const p = (n / ROWS) * 100; return `${p >= 10 ? Math.round(p) : +p.toPrecision(2)}%` }, MAX = 40000
/** The little pages in a random-looking but fixed order. */
const MIX = Array.from({ length: 160 }, (_, i) => [Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1, i] as const).sort((a, b) => a[0] - b[0]).reduce<number[]>((r, [, i], n) => { r[i] = n; return r }, [])
/** Which of the 160 little pages in the picture get touched. */
const spots = (s: S) => { const n = count(s.d), share = s.sorted ? Math.max(1 / PAGES, n / ROWS) : pages(n) / PAGES, k = Math.max(1, Math.round(share * 160)); return Array.from({ length: 160 }, (_, i) => (s.sorted ? i >= 20 - Math.max(0, k - 140) && i < 20 - Math.max(0, k - 140) + k : MIX[i]! < k)) }

export const ui: Ui<S> = {
  h: 308,
  start: () => ({ d: 13, sorted: false, say: 'Your query matches 20 rows out of a million. The index wins by far. Let it match more.' }),
  dials: (s) => [{ id: 'd', label: 'Rows that match', min: 0, max: 60, step: 1, value: s.d, text: `${f(count(s.d))}, ${pct(count(s.d))}` }],
  keys: (s) => [{ id: 'far', group: 'Where the rows lie', text: 'All over the table', on: !s.sorted }, { id: 'near', group: 'Where the rows lie', text: 'Next to each other', on: s.sorted }],
  act: (s, id, v) => {
    const n: S = { ...s, d: id === 'd' ? v! : s.d, sorted: id === 'near' ? true : id === 'far' ? false : s.sorted, won: undefined, after: undefined }, c = count(n.d), w = cheaper(c, n.sorted)
    if (w === 'scan') return { ...n, say: '', won: n.sorted ? `It took ${pct(c)} of the table this time. Rows that lie together can be read in one go, so the index stays worth it for far longer.` : `At ${pct(c)} of the rows, the index is already too expensive. The rows lie all over the table, and jumping to ${f(pages(c))} pages costs more than reading all ${f(PAGES)} in one go. The planner isn’t broken. It did the sum.`, after: n.sorted ? ['far', 'Back to scattered rows'] : ['near', 'What if they lie together?'] }
    return { ...n, say: `${f(c)} rows: the index costs ${f(index(c, n.sorted))}, the whole table ${f(scan())}. The index wins.${n.sorted && id === 'near' ? ' With the rows next to each other, it wins easily. Keep going.' : ''}` }
  },
  view: (s) => {
    const n = count(s.d), a = index(n, s.sorted), b = scan(), w = cheaper(n, s.sorted)
    return pit('p', 50, 34, 91, 118) + note('pt', 50, 16, s.sorted ? 'The pages it needs, side by side' : 'The pages it needs, all over the table')
      + put('dots', 50, 46, spots(s).map((on) => `<i${on ? ' class="on"' : ''}></i>`).join(''), 'dots top', 85)
      + meter('i', 50, 172, 91, a / MAX, w === 'index' ? 'srv' : 'mid', 'Use the index', f(a)) + meter('t', 50, 222, 91, b / MAX, w === 'scan' ? 'srv' : 'mid', 'Read the whole table', f(b))
      + note('v', 50, 284, w === 'index' ? 'The planner takes the index' : 'The planner reads the whole table', 'strong')
  },
}
export const mount = play(ui)
