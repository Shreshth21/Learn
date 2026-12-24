import { play, type State, type Ui } from './play'
import { can, done, fresh, go, NEXT, USES, type Code, type Move, type World } from './rename'
import { chip, note, place, table, wires, type Cell } from './scene'

interface S extends State { w: World; n: number }
const RELEASE: Record<Code, string> = { old: 'Release: write both', both: 'Release: read mobile', reads: 'Release: forget phone', new: 'All released' }
const DOES: Record<Code, string> = { old: 'reads and writes phone', both: 'writes both, reads phone', reads: 'writes both, reads mobile', new: 'reads and writes mobile' }
const OK: Record<Move, string> = { rename: '', add: 'A new, empty column. The running code doesn’t notice.', copy: 'Copied in small steps. The old rows have their number in both columns now.', release: '', drop: '' }

export const ui: Ui<S> = {
  h: 296,
  start: () => ({ w: fresh(), n: 0, say: 'The column “phone” should be called “mobile”. Customers are using the site right now.' }),
  keys: ({ w }) => [
    { id: 'rename', text: 'Rename it', tone: 'quiet', off: !can(w, 'rename') }, { id: 'add', text: 'Add mobile', tone: 'quiet', off: !can(w, 'add') }, { id: 'copy', text: 'Copy the rows', tone: 'quiet', off: !can(w, 'copy') }, { id: 'drop', text: 'Drop phone', tone: 'quiet', off: !can(w, 'drop') },
    { id: 'release', text: RELEASE[w.code], off: !can(w, 'release') }, { id: 'reset', text: 'Start over', tone: 'quiet', off: w.code === 'old' && w.mobile === 'none' && w.phone },
  ],
  act: (s, id) => {
    if (id === 'reset') return ui.start()
    const m = id as Move, w = go(s.w, m), n = s.n + 1
    if (w.error) return { w, n, say: `Customers see errors. ${w.error}` }
    if (done(w)) return { w, n, say: '', won: 'Six small steps instead of one, and no customer noticed. At every moment, the table suited both the code that was running and the code that came next. That’s the whole trick: add, move, and only then take away.' }
    if (m === 'copy') return { w, n, say: w.mobile === 'part' ? 'Copied. But the running code still writes new numbers only to “phone”.' : OK.copy }
    if (m === 'release') return { w, n, say: w.code === 'both' ? 'New numbers go into both columns now. What about the customers from before?' : w.code === 'reads' ? 'The site reads “mobile”. It still writes both, so you could go back at any time.' : 'Nobody uses “phone” any more.' }
    return { w, n, say: OK[m] }
  },
  view: ({ w }) => {
    const u = USES[w.code], cell = (c: 'phone' | 'mobile', i: number): Cell => (c === 'phone' ? (w.phone ? [`555 0${i}1`, 'dns'] : ['–', 'mid']) : w.mobile === 'none' ? ['–', 'mid'] : w.mobile === 'empty' ? (u.writes.includes('mobile') && i === 3 ? [`555 0${i}1`, 'you'] : ['empty', 'mid']) : w.mobile === 'part' && i === 3 ? ['outdated', 'bad'] : [`555 0${i}1`, 'you'])
    return wires(296, [[24, 66, 52, 66, w.error ? 'bad' : 'srv']]) + place('s', 17, 72, 'server', w.error ? 'bad' : 'you', 'Your site', '') + chip('e', 17, 132, w.error ? 'errors' : 'all fine', w.error ? 'bad' : 'srv')
      + table('t', 68, 12, 56, 'customers', ['name', ...(w.phone ? ['phone'] : []), ...(w.mobile !== 'none' ? ['mobile'] : [])], ['Asha', 'Ravi', 'Meera'].map((x, i) => [x, ...(w.phone ? [cell('phone', i + 1)] : []), ...(w.mobile !== 'none' ? [cell('mobile', i + 1)] : [])]))
      + note('d', 50, 208, `The running code ${DOES[w.code]}`, 'strong') + note('x', 50, 240, NEXT[w.code] ? 'You can only release one version at a time' : 'The last version is running') + note('c', 50, 268, w.phone && w.mobile !== 'none' ? 'Meera changes her number now and then' : '')
  },
}
export const mount = play(ui)
