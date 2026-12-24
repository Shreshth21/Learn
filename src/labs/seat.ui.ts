import { play, type State, type Ui } from './play'
import { chip, list, note, ops, place } from './scene'
import { canRun, fresh, over, step, STEPS, type Mode, type Who, type World } from './seat'

interface S extends State { w: World }
const N = ['Asha', 'Ravi'], begin = (mode: Mode, say: string): S => ({ w: fresh(mode), say })
const plan = (m: Mode) => STEPS.map((s, i) => (i === 0 && m === 'lock' ? 'free? + lock' : s))

export const ui: Ui<S> = {
  h: 292,
  start: () => begin('rc', 'Both want seat 12A. Each app looks first, and takes the seat if it’s free. Who goes next?'),
  keys: ({ w }) => [
    ...([0, 1] as const).map((t) => ({ id: `r${t}`, text: w.sides[t].asleep ? `${N[t]} waits` : w.sides[t].end ? `${N[t]} is done` : `Run ${N[t]}`, tone: t ? ('dns' as const) : undefined, off: !canRun(w, t) })),
    { id: 'reset', text: 'Start over', tone: 'quiet', off: w.sides.every((s) => s.pc === 0) },
    { id: 'rc', group: 'Level', text: 'Read committed', on: w.mode === 'rc' }, { id: 'rr', group: 'Level', text: 'Repeatable read', on: w.mode === 'rr' }, { id: 'lock', group: 'Level', text: 'FOR UPDATE', on: w.mode === 'lock' },
  ],
  act: ({ w }, id) => {
    if (id === 'rc') return begin('rc', 'Read committed, the default in PostgreSQL. Every statement sees what’s committed at that moment.')
    if (id === 'rr') return begin('rr', 'Repeatable read: each transaction works with one snapshot from start to end. Try to sell the seat twice.')
    if (id === 'lock') return begin('lock', 'SELECT … FOR UPDATE: whoever looks also locks the row. Try to sell the seat twice.')
    if (id === 'reset') return begin(w.mode, 'The seat is free again.')
    const t = (id === 'r1' ? 1 : 0) as Who, o = (1 - t) as Who, n = step(w, t), me = n.sides[t], was = w.sides[t], other = n.sides[o]
    if (n.sold > 1) return { w: n, say: '', won: 'Both apps looked, both saw a free seat, and both sold it. No error. Read committed is the default, and it doesn’t protect a decision that you make between a read and a write.', after: ['lock', 'Now lock the row first'] }
    if (me.asleep) return { w: n, say: was.pc === 0 ? `${N[o]} has locked the row. ${N[t]} has to wait before even looking.` : `${N[o]} is changing the same row, so ${N[t]}’s update waits.` }
    if (me.end === 'error') return { w: n, say: `ERROR: could not serialize access due to concurrent update. The row changed after ${N[t]}’s snapshot. The app has to start again, and will then see that the seat is gone.` }
    if (me.end === 'sorry') return { w: n, say: `${N[t]} sees that the seat is taken. Correct, but too late for you. Let both look before anyone takes it.` }
    if (me.end === 'got it') {
      if (w.sides[o].asleep) return { w: n, say: other.end === 'error' ? `${N[t]} has the seat. ${N[o]}’s waiting update gets an error: could not serialize access due to concurrent update.` : other.end === 'sorry' ? `${N[t]} has the seat. Only now can ${N[o]} look, and sees that it’s taken. One seat, one buyer.` : `${N[t]} has the seat. ${N[o]}’s update was waiting, and simply goes ahead.` }
      return { w: n, say: over(n) ? 'One seat, one buyer.' : `${N[t]} has the seat, for good. ${N[o]} ${other.saw === 'free' ? 'still thinks it’s free.' : 'hasn’t looked yet.'}` }
    }
    return { w: n, say: was.pc === 0 ? `${N[t]} looks: seat 12A is free.${other.saw === 'free' ? ` ${N[o]} saw the same.` : ''}` : `${N[t]} writes a name on the seat. It isn’t committed yet, so nobody else can see it.` }
  },
  view: ({ w }) => {
    const p = plan(w.mode), end = (t: Who) => { const s = w.sides[t]; return s.end ? chip(`e${t}`, t ? 82 : 18, 244, s.end === 'got it' ? '12A is yours' : s.end === 'error' ? 'error, try again' : 'sorry, taken', s.end === 'got it' ? (w.sold > 1 ? 'bad' : 'srv') : s.end === 'error' ? 'bad' : 'mid') : '' }
    return place('a', 18, 48, 'laptop', 'you', 'Asha') + place('b', 82, 48, 'laptop', 'dns', 'Ravi') + place('s', 50, 58, 'table', w.sold > 1 ? 'bad' : w.owner === null ? 'srv' : 'lock', 'Seat 12A', w.sold > 1 ? 'sold twice' : w.owner === null ? 'free' : `sold to ${N[w.owner]}`)
      + (w.lock !== null ? chip('k', 50, 132, `lock: ${N[w.lock]}`, 'lock', 'flat') : note('k0', 50, 132, 'no lock'))
      + list('la', 18, 102, 33, 'you', w.sides[0].end ? p.map((x) => [x, 'done']) : ops(p, w.sides[0].pc, w.sides[0].asleep)) + list('lb', 82, 102, 33, 'dns', w.sides[1].end ? p.map((x) => [x, 'done']) : ops(p, w.sides[1].pc, w.sides[1].asleep)) + end(0) + end(1)
  },
}
export const mount = play(ui)
