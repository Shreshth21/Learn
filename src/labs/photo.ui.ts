import { commit, fresh, read, update, visible, type Level, type World } from './photo'
import { play, type State, type Ui } from './play'
import { chip, cube, note, place, wires } from './scene'

interface S extends State { w: World }
const begin = (level: Level, say: string): S => ({ w: fresh(level), say })

export const ui: Ui<S> = {
  h: 288,
  start: () => begin('rc', 'Asha changes a balance from 100 to 50. Ravi reads it, as often as you like. You choose who goes next.'),
  keys: ({ w }) => [
    { id: 'w', text: w.writer === 0 ? 'Asha writes 50' : w.writer === 1 ? 'Asha commits' : 'Asha is done', off: w.writer === 2 }, { id: 'r', text: 'Ravi reads', tone: 'dns', off: w.reads.length >= 4 },
    { id: 'reset', text: 'Start over', tone: 'quiet', off: w.clock === 1 },
    { id: 'rc', group: 'Ravi’s level', text: 'Read committed', on: w.level === 'rc' }, { id: 'rr', group: 'Ravi’s level', text: 'Repeatable read', on: w.level === 'rr' },
  ],
  act: ({ w }, id) => {
    if (id === 'rc') return begin('rc', 'Read committed: every query gets a new photo of the database.')
    if (id === 'rr') return begin('rr', 'Repeatable read: Ravi’s first query takes a photo, and he keeps looking at that one.')
    if (id === 'reset') return begin(w.level, 'One row, one version.')
    if (id === 'w') return w.writer === 0 ? { w: update(w), say: 'The old version stays. A second one stands next to it, and only Asha can see it.' } : { w: commit(w), say: `Committed. The new balance is 50, for everyone. For everyone?${w.reads.length && w.level === 'rr' ? '' : ' Let Ravi read.'}` }
    const n = read(w), r = n.reads.at(-1)!
    if (r.late) return { w: n, say: '', won: 'Ravi reads 100, although 50 is committed. His transaction works with a photo from before the change, and the old version is still there for exactly that reason. Nobody waited, and his numbers fit together to the end.' }
    if (w.writer === 1) return { w: n, say: 'Ravi gets 100, and at once. He doesn’t wait for Asha, he just reads the older version. Now, can he still get it after she commits?' }
    if (w.writer === 2) return { w: n, say: w.level === 'rc' ? 'Ravi gets 50. A new query, a new photo, and Asha had committed. Is there a level where he keeps the old one?' : 'Ravi gets 50. His first query came after the commit, so that’s when his photo was taken. He has to look earlier.' }
    return { w: n, say: w.level === 'rr' ? 'Ravi gets 100, and his photo is taken.' : 'Ravi gets 100.' }
  },
  view: ({ w }) => {
    const two = w.versions.length > 1, y = (i: number) => (two ? 62 + i * 100 : 100), next = w.level === 'rr' && w.photo !== null ? w.photo : w.clock, sees = w.versions.indexOf(visible(w.versions, next))
    return wires(288, [[74, 104, 58, y(sees), 'dns'], ...(two && w.writer < 2 ? [[24, 104, 42, y(1), 'you'] as [number, number, number, number, string]] : [])])
      + place('a', 14, 108, 'laptop', 'you', 'Asha', 'writes') + place('b', 86, 108, 'laptop', 'dns', 'Ravi', 'reads')
      + w.versions.map((v, i) => cube(`v${i}`, 50, y(i), v.value, i === 0 && w.writer === 2 ? 'mid' : v.at === null ? 'you' : 'srv') + note(`n${i}`, 50, y(i) + 38, v.at === null ? 'not committed' : i === 0 && w.writer === 2 ? 'old version' : two && i === 1 ? 'committed' : 'the row')).join('')
      + (w.level === 'rr' && w.photo !== null ? chip('ph', 86, 46, 'photo taken', 'lock', 'flat') : '')
      + note('rt', 50, 236, w.reads.length ? 'What Ravi got, in order' : 'Ravi hasn’t read yet') + w.reads.map((r, i) => cube(`r${i}`, 50 + (i - (w.reads.length - 1) / 2) * 11, 264, r.value, r.value === 100 ? 'dns' : 'srv', 's')).join('')
  },
}
export const mount = play(ui)
