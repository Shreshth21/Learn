import { play, type State, type Ui } from './play'
import { chip, list, note, ops, place, put } from './scene'
import { crash, fresh, step, steps, total, type World } from './vanish'

interface S extends State { w: World }
const m = (n: number) => n.toLocaleString('en-US'), begin = (tx: boolean, say: string): S => ({ w: fresh(tx), say })

export const ui: Ui<S> = {
  h: 330,
  start: () => begin(false, 'Asha sends Ravi 500. That’s two updates. The power switch is yours.'),
  keys: ({ w }) => [
    { id: 'step', text: 'Next step', off: w.dead || w.pc >= steps(w.tx).length }, { id: 'cut', text: 'Cut the power', tone: 'dns', off: w.dead || w.pc === 0 }, { id: 'reset', text: 'Start over', tone: 'quiet', off: w.pc === 0 },
    { id: 'no', group: 'Transaction', text: 'Two updates', on: !w.tx }, { id: 'tx', group: 'Transaction', text: 'One transaction', on: w.tx },
  ],
  act: ({ w }, id) => {
    if (id === 'no') return begin(false, 'Two separate updates. Each one is final as soon as it’s done.')
    if (id === 'tx') return begin(true, 'The same two updates, between BEGIN and COMMIT. Cut the power wherever you like.')
    if (id === 'reset') return begin(w.tx, 'Both accounts are back where they were.')
    if (id === 'cut') {
      const n = crash(w)
      if (total(n) < 1200) return { w: n, say: '', won: '500 rupees are gone. Asha paid, Ravi got nothing, and the database is perfectly happy, because each update by itself was fine. It never knew that the two belong together.', after: ['tx', 'Now as one transaction'] }
      return { w: n, say: n.undone ? 'After the restart, the database found an unfinished transaction and undid it. Asha has her 1,000 again. As if nothing had happened.' : 'Both updates were done, so nothing is missing. Cut it earlier.' }
    }
    const op = steps(w.tx)[w.pc]!, n = step(w)
    return { w: n, say: op === 'BEGIN' ? 'From here on, everything counts as one step.' : op === 'COMMIT' ? 'Now it’s final, and everyone can see it.' : op.startsWith('Asha') ? (w.tx ? '500 is missing, but only inside this transaction. Everyone else still sees 1,000.' : 'Asha’s 500 is gone from her account. Ravi doesn’t have it yet.') : w.tx ? 'Both sides are done, but not yet final.' : 'Ravi has it. All is well.' }
  },
  view: ({ w }) => {
    const [a, b] = w.open ?? w.saved, t = total(w), tone = w.open ? 'lock' : null
    return place('a', 20, 92, 'db', 'you', 'Asha') + place('b', 80, 92, 'db', 'srv', 'Ravi') + chip('ca', 20, 28, m(a), tone ?? 'you', 'big') + chip('cb', 80, 28, m(b), tone ?? 'srv', 'big')
      + put('t', 50, 44, `<b>${m(t)}</b><br>in total`, `note result ${t < 1200 ? 'bad' : ''}`)
      + note('st', 50, 146, w.dead ? 'After the restart' : w.open ? 'Purple: not committed yet' : w.tx && w.pc ? 'Committed' : 'Everything here is saved', w.dead ? 'strong' : '')
      + list('l', 50, 164, 56, 'you', ops(steps(w.tx), w.pc))
  },
}
export const mount = play(ui)
