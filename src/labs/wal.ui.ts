import { play, type State, type Ui } from './play'
import { chip, list, note, ops, place, wires } from './scene'
import { crash, fresh, restart, step, steps, type Mode, type World } from './wal'

interface S extends State { w: World; up: boolean }
const begin = (mode: Mode, say: string): S => ({ w: fresh(mode), up: true, say })

export const ui: Ui<S> = {
  h: 364,
  start: () => begin('log', 'Asha pays 50, so her balance goes from 100 to 50. Take it one step at a time, and cut the power whenever you like.'),
  keys: ({ w, up }) => [
    ...(w.dead ? [{ id: 'up', text: 'Start it up again', off: up }] : [{ id: 'step', text: 'Next step', off: w.pc >= 4 }, { id: 'cut', text: 'Cut the power', tone: 'dns' as const, off: w.pc === 0 }]),
    { id: 'reset', text: 'Start over', tone: 'quiet', off: w.pc === 0 },
    { id: 'log', group: 'Order', text: 'Log, then answer', on: w.mode === 'log' }, { id: 'late', group: 'Order', text: 'Answer, then log', on: w.mode === 'late' },
  ],
  act: ({ w }, id) => {
    if (id === 'log') return begin('log', 'The log goes to disk first. Only then does the database say “committed”.')
    if (id === 'late') return begin('late', 'It says “committed” right away, and writes the log a moment later. That’s faster. PostgreSQL calls it synchronous_commit = off.')
    if (id === 'reset') return begin(w.mode, 'From the top.')
    if (id === 'cut') return { w: crash(w), up: false, say: `The memory is empty. In the table file it says ${w.page}. ${w.said && w.page === 100 ? 'But the customer was told “committed”. Start it up again.' : 'Start it up again.'}` }
    if (id === 'up') {
      const n = restart(w)
      if (w.said && n.page === 100) return { w: n, up: true, say: '', won: 'The payment was “committed”, and now it never happened. The database answered before the log was on the disk, so after the crash it had nothing to repeat. That’s the whole idea of a write-ahead log: write first, promise second.', after: ['log', 'Back to log first'] }
      return { w: n, up: true, say: n.replayed ? (w.said ? 'The table file was old, but the log knew better. The database repeated the entry, and the balance is 50. Nothing is lost.' : 'The log had the entry, so the payment is there, although nobody had been told yet. No promise was broken.') : n.page === 50 ? 'The balance is 50. The page had already reached the disk.' : 'The payment is gone, but nobody had been told that it went through. No promise was broken.' }
    }
    const op = steps(w.mode)[w.pc]!, n = step(w)
    return { w: n, up: true, say: op.startsWith('change') ? 'The balance is 50, but only in memory. On the disk it still says 100.' : op.startsWith('log') ? 'A short line at the end of the log: “balance is now 50”. It’s on the disk.' : op.startsWith('say') ? (n.log ? 'The customer hears “committed”. The table file is still old. Is that dangerous?' : 'The customer hears “committed”. And what’s on the disk?') : 'Some time later, the page itself is written too.' }
  },
  view: ({ w }) => wires(364, [[24, 78, 74, 54, w.log ? 'lock' : 'off'], [24, 78, 74, 146, w.page === 50 ? 'srv' : 'off']])
    + place('m', 17, 84, 'ram', 'dns', 'Memory', '', w.mem === null ? 'dim' : '') + place('l', 83, 54, 'book', 'lock', 'Log', 'on disk') + place('t', 83, 150, 'disk', 'srv', 'Table file', 'on disk')
    + chip('cm', 17, 24, w.mem === null ? 'empty' : w.mem, w.mem === null ? 'bad' : 'dns') + chip('cl', 50, 34, w.log ? 'is now 50' : 'no entry', w.log ? 'lock' : 'mid', w.log ? '' : 'flat') + chip('ct', 50, 142, `says ${w.page}`, w.page === 50 ? 'srv' : 'mid', w.page === 50 ? '' : 'flat')
    + list('s', 34, 196, 56, 'you', ops(steps(w.mode), w.pc)) + (w.said ? chip('c', 81, 236, 'committed', w.dead && w.page === 100 ? 'bad' : 'srv') : '') + note('p', 81, 280, w.dead && w.mem === null ? 'Power is off' : w.dead ? 'Back up' : 'Power is on', w.dead && w.mem === null ? 'bad' : ''),
}
export const mount = play(ui)
