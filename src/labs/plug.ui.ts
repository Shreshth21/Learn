import { play, type State, type Ui } from './play'
import { fresh, later, lied, pull, step, steps, type World } from './plug'
import { chip, lane, list, note, ops, place } from './scene'

interface S extends State { w: World }
const begin = (sync: boolean, say: string): S => ({ w: fresh(sync), say })

export const ui: Ui<S> = {
  h: 300,
  start: () => begin(false, 'A program is about to save notes.txt. Run it one step at a time. The plug is yours.'),
  keys: ({ w }) => [
    { id: 'step', text: 'Next step', off: w.dead || w.pc >= steps(w.sync).length }, { id: 'pull', text: 'Pull the plug', tone: 'dns', off: w.dead || w.pc === 0 },
    { id: 'later', text: 'Let time pass', tone: 'quiet', off: w.dead || !w.cache || w.disk }, { id: 'reset', text: 'Start over', tone: 'quiet', off: w.pc === 0 },
    { id: 'no', group: 'fsync', text: 'Without fsync', on: !w.sync }, { id: 'yes', group: 'fsync', text: 'With fsync', on: w.sync },
  ],
  act: ({ w }, id) => {
    if (id === 'no') return begin(false, 'The program writes and says “Saved”.')
    if (id === 'yes') return begin(true, 'Now it calls fsync before it says anything. Try to lose the file again.')
    if (id === 'reset') return begin(w.sync, 'From the top.')
    if (id === 'later') return { w: later(w), say: 'After a while the kernel wrote its copy to the disk by itself. Now the file is safe, with or without fsync.' }
    if (id === 'pull') {
      const n = pull(w)
      if (lied(n)) return { w: n, say: '', won: 'It said “Saved”, and the file is gone. write() only hands your data to the kernel, which keeps it in memory and writes it to the disk later. Until then it lives on electricity.', after: ['yes', 'Now try it with fsync'] }
      return { w: n, say: n.disk ? 'Power gone, and the file is still there. It had reached the disk.' : w.sync ? 'The file is gone, but the program never said it was saved. Nobody was lied to.' : 'The file is gone. But the program hadn’t said “Saved” yet, so it never made a promise.' }
    }
    const op = steps(w.sync)[w.pc], n = step(w)
    return { w: n, say: op === 'write()' ? 'write() is back already. The data is in the kernel’s memory, called the page cache. The disk knows nothing.' : op === 'fsync()' ? 'fsync() took much longer. It waited until the disk had the data.' : 'The program says “Saved”. Is it?' }
  },
  view: ({ w }) => lane('l1', 14, 50, 74) + lane('l2', 50, 86, 74)
    + place('app', 14, 80, 'app', 'you', 'Program', '', w.dead ? 'dim' : '') + place('pc', 50, 80, 'ram', 'dns', 'Page cache', 'in memory', w.dead ? 'dim' : '') + place('disk', 86, 80, 'disk', 'srv', 'Disk')
    + (w.app ? chip('f1', 14, 20, 'notes.txt', 'you') : '') + (w.cache ? chip('f2', 50, 20, 'notes.txt', 'dns') : '') + (w.disk ? chip('f3', 86, 20, 'notes.txt', 'srv') : '')
    + list('p', 28, 150, 46, 'you', ops(steps(w.sync), w.pc)) + (w.said ? chip('said', 74, 176, 'Saved', lied(w) ? 'bad' : 'srv', 'big') : '')
    + note('pw', 74, 236, w.dead ? 'Power is off' : 'Power is on', w.dead ? 'bad' : ''),
}
export const mount = play(ui)
