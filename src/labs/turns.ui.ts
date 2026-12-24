import { play, type State, type Ui } from './play'
import { note, place, put, type Tone } from './scene'
import { average, inOrder, inTurns, JOBS, waits, type Job, type Slice } from './turns'

interface S extends State { order: Job[]; turns: boolean }
const TONE: Record<Job, Tone> = { A: 'you', B: 'dns', C: 'lock' }, ALL: Job[] = ['A', 'B', 'C']
const slices = (s: S): Slice[] => (s.turns ? inTurns(3) : inOrder(s.order)), ms = (x: number) => String(Math.round(x * 10) / 10)

export const ui: Ui<S> = {
  h: 262,
  start: () => ({ order: [], turns: false, say: 'All three arrived at the same moment. Who gets the core first?' }),
  keys: (s) => [
    ...ALL.map((j) => ({ id: j, text: `${j}, ${JOBS[j]} ms`, tone: j === 'B' ? ('dns' as const) : j === 'C' ? ('quiet' as const) : undefined, off: s.turns || s.order.includes(j) })),
    { id: 'reset', text: 'Start over', tone: 'quiet', off: !s.order.length && !s.turns },
  ],
  act: (s, id) => {
    if (id === 'reset') return ui.start()
    if (id === 'rr') { const x = inTurns(3); return { order: [], turns: true, say: `In turns of 3 ms: ${ms(average(x))} ms on average. Worse than 3, but nobody had to know the lengths, and everyone got a first turn within 6 ms. That’s why real schedulers take turns.` } }
    const order = [...s.order, id as Job], n: S = { order, turns: false, say: '' }
    if (order.length < 3) return { ...n, say: order.length === 1 && id === 'A' ? 'A has the core for 24 ms. B and C each need 3 ms, and they stand behind it.' : `${id} runs. Who’s next?` }
    const a = average(inOrder(order)), [wa, wb, wc] = waits(inOrder(order))
    if (a > 3) return { ...n, say: `Average wait: ${ms(a)} ms. A waited ${wa}, B ${wb} and C ${wc}. ${order[0] === 'A' ? 'Two short jobs stood behind one long one.' : 'Better. One short job is still behind the long one.'}` }
    return { ...n, won: `(${wa} + ${wb} + ${wc}) ÷ 3 = 3 ms, and before it was 17. The core did exactly the same work in the same 30 ms. One long job in front makes everyone wait, so let the short ones go first.`, after: ['rr', 'Now let them take turns'] }
  },
  view: (s) => {
    const x = slices(s), w = waits(x), who = ALL.filter((j) => x.some((y) => y.job === j))
    return ALL.map((j, i) => place(j, 17 + i * 22, 50, 'thread', TONE[j], j, x.length && who.includes(j) ? `wait ${w[who.indexOf(j)]} ms` : `needs ${JOBS[j]} ms`, x.length && !who.includes(j) ? 'dim' : '')).join('')
      + place('core', 86, 50, 'cpu', 'srv', 'One core')
      + note('t', 50, 122, 'What the core does, from left to right')
      + put('g', 50, 138, `<div>${x.map((y) => `<i class="k-${TONE[y.job]}" style="width:${((y.to - y.from) / 30) * 100}%">${y.job}</i>`).join('')}</div>`, 'timebar top', 91)
      + note('z', 7, 192, '0') + note('e', 91, 192, '30 ms')
      + put('avg', 50, 216, `<b>${x.length === 3 || s.turns ? `${ms(average(x))} ms` : '–'}</b> average wait`, 'note result top')
  },
}
export const mount = play(ui)
