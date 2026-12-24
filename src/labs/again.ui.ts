import { crash, finished, fresh, LOG, lost, restart, START, step, steps, twice, type Mode, type World } from './again'
import { play, type State, type Ui } from './play'
import { chip, cube, list, note, ops, place, put } from './scene'

interface S extends State { w: World }
const begin = (mode: Mode, say: string): S => ({ w: fresh(mode), say })

export const ui: Ui<S> = {
  h: 318,
  start: () => begin('work', 'Three orders are waiting, and each takes one book from the stock. 10 books should end at 7. Crash the worker whenever you like.'),
  keys: ({ w }) => [
    ...(w.crashed ? [{ id: 'up', text: 'Start it again' }] : [{ id: 'step', text: 'Next step', off: finished(w) }, { id: 'crash', text: 'Crash', tone: 'dns' as const, off: finished(w) }]), { id: 'reset', text: 'Start over', tone: 'quiet' },
    { id: 'work', group: 'Which comes first', text: 'Work first', on: w.mode === 'work' }, { id: 'mark', group: 'Which comes first', text: 'Bookmark first', on: w.mode === 'mark' }, { id: 'ids', group: 'Which comes first', text: 'Remember ids', on: w.mode === 'ids' },
  ],
  act: ({ w }, id) => {
    if (id === 'work') return begin('work', 'First the work, then the bookmark.')
    if (id === 'mark') return begin('mark', 'First the bookmark, then the work. Can you still count one twice?')
    if (id === 'ids') return begin('ids', 'The worker writes down each order’s id, in the same transaction as the stock. Try to break it.')
    if (id === 'reset') return begin(w.mode, '10 books, three orders.')
    if (id === 'crash') return { w: crash(w), say: `The worker is gone, and forgets everything. What’s left is the stock, ${w.stock}, and the bookmark, at ${LOG[w.mark] ?? 'the end'}.` }
    if (id === 'up') { const n = restart(w), l = lost(n); return { w: n, say: l.length ? `It goes on from the bookmark. But order ${l[0]} was never taken from the stock, and nobody will come back to it. Not twice, but never. Most teams would rather have twice.` : `It goes on from the bookmark: ${LOG[n.mark] ?? 'nothing left to do'}.${w.done.includes(LOG[n.mark] ?? 0) ? ' That one again?' : ''}` } }
    const op = steps(w.mode)[w.pc]!, now = LOG[w.at], n = step(w)
    if (twice(n).length > twice(w).length) return { w: n, say: '', won: `Order ${now} took two books. The worker had done the work and crashed before it moved the bookmark, so after the restart the same message came again. This happens with every crash and every release. Expect it, and make the second time harmless.`, after: ['ids', 'Now remember the ids'] }
    if (finished(n)) return { w: n, say: n.stock === START - 3 ? '10 − 3 = 7. All three orders, once each.' : `Finished, and the stock says ${n.stock}. It should be 7.` }
    if (n.skipped) return { w: n, say: `It has seen ${now} before, so it leaves the stock alone. The message came twice, and that did no harm.` }
    return { w: n, say: op === 'read' ? `The worker reads order ${now}.` : op.startsWith('move') ? `The bookmark now points to ${LOG[n.mark] ?? 'the end'}.` : `One book less: ${n.stock}.${w.mode === 'ids' ? ` And ${now} is on the list.` : ' The bookmark hasn’t moved yet.'}` }
  },
  view: ({ w }) => {
    const x = (i: number) => 16 + i * 17, dup = twice(w)
    return note('lt', 33, 16, 'The log') + LOG.map((id, i) => cube(`m${i}`, x(i), 52, id, dup.includes(id) ? 'bad' : i < w.mark ? 'mid' : 'srv')).join('')
      + chip('mark', x(Math.min(3, w.mark)), 96, 'bookmark', 'you') + place('wk', 82, 56, 'server', w.crashed ? 'bad' : 'dns', w.crashed ? 'Crashed' : 'Worker', w.crashed ? '' : w.pc > 0 ? `has ${LOG[w.at]}` : 'ready')
      + list('l', 30, 132, 50, 'dns', w.crashed ? steps(w.mode).map((s) => [s, 'off']) : ops(steps(w.mode), finished(w) ? 3 : w.pc))
      + put('s', 79, 138, `Stock<br><b>${w.stock}</b>`, `note result top${dup.length ? ' bad' : ''}`)
      + put('d', 50, 268, w.done.length ? `Taken from the stock: ${w.done.map((d, i) => (w.done.indexOf(d) !== i ? `<b class="twice">${d} again</b>` : d)).join(', ')}${w.mode === 'ids' && w.ids.length ? '<br>Ids on the list: ' + w.ids.join(', ') : ''}` : 'Nothing taken from the stock yet', 'note top', 90)
  },
}
export const mount = play(ui)
