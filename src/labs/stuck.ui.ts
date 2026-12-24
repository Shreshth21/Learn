import { play, type State, type Ui } from './play'
import { list, ops, place, wires } from './scene'
import { canRun, fresh, ORDER, over, step, stuck, type Who, type World } from './stuck'

interface S extends State { w: World }
const N = ['A', 'B'], L = ['Asha’s', 'Ravi’s'], begin = (same: boolean, say: string): S => ({ w: fresh(same), say })
const plan = (same: boolean, t: Who) => [`lock ${L[ORDER(same)[t][0]]}`, `lock ${L[ORDER(same)[t][1]]}`, 'move money', 'unlock both']

export const ui: Ui<S> = {
  h: 306,
  start: () => begin(false, 'A moves money from Asha to Ravi, and B from Ravi to Asha. Each needs both locks. Who goes first?'),
  keys: ({ w }) => [
    ...([0, 1] as const).map((t) => ({ id: `r${t}`, text: w.asleep[t] ? `${N[t]} is asleep` : w.pc[t] >= 4 ? `${N[t]} is done` : `Run ${N[t]}`, tone: t ? ('dns' as const) : undefined, off: !canRun(w, t) })),
    { id: 'reset', text: 'Start over', tone: 'quiet', off: w.pc[0] + w.pc[1] === 0 },
    { id: 'cross', group: 'Order of locks', text: 'Own account first', on: !w.same }, { id: 'same', group: 'Order of locks', text: 'Always Asha first', on: w.same },
  ],
  act: ({ w }, id) => {
    if (id === 'cross') return begin(false, 'Each thread locks the account it takes money from first.')
    if (id === 'same') return begin(true, 'Both threads now lock Asha’s account first, whichever way the money goes. Try to get them stuck.')
    if (id === 'reset') return begin(w.same, 'Who goes first?')
    const t = (id === 'r1' ? 1 : 0) as Who, o = (1 - t) as Who, n = step(w, t), pc = w.pc[t]
    if (stuck(n)) return { w: n, say: '', won: 'A waits for B, and B waits for A. Neither lets go of what it has, so nothing will ever happen again. No error, no crash, and no CPU in use. It takes a circle, and your order of steps made one.', after: ['same', 'Now with one fixed order'] }
    if (over(n)) return { w: n, say: w.same ? 'Both finished. Try any order you like: whoever comes second waits with empty hands, so there’s never a circle.' : 'Both finished, because one was done before the other needed its lock. Switch earlier this time.' }
    if (n.asleep[t]) return { w: n, say: `${L[ORDER(w.same)[t][pc]!]} account is locked by ${N[o]}. ${N[t]} sleeps until it’s free${pc ? `, and keeps ${L[ORDER(w.same)[t][0]]} lock while it sleeps` : ', holding nothing'}.` }
    if (pc < 2) return { w: n, say: `${N[t]} has locked ${L[ORDER(w.same)[t][pc]!]} account.` }
    return { w: n, say: pc === 2 ? `${N[t]} has both locks, so it can move the money.` : w.asleep[o] ? `${N[t]} let go of both. ${N[o]} wakes up with the lock it wanted.` : `${N[t]} let go of both.` }
  },
  view: ({ w }) => {
    const line: [number, number, number, number, string][] = []
    ;([0, 1] as const).forEach((t) => { const x = t ? 78 : 22; ([0, 1] as const).forEach((l) => { const y = l ? 208 : 92; if (w.owner[l] === t) line.push([x, 60, 50, y, t ? 'dns' : 'you']); else if (w.asleep[t] && ORDER(w.same)[t][w.pc[t]] === l) line.push([x, 60, 50, y, 'bad']) }) })
    return wires(306, line) + place('a', 17, 50, 'thread', 'you', 'Thread A', w.asleep[0] ? 'asleep' : '') + place('b', 83, 50, 'thread', 'dns', 'Thread B', w.asleep[1] ? 'asleep' : '')
      + place('l0', 50, 90, 'lock', w.owner[0] === null ? 'mid' : 'lock', L[0]!, w.owner[0] === null ? 'free' : `${N[w.owner[0]]} has it`) + place('l1', 50, 210, 'lock', w.owner[1] === null ? 'mid' : 'lock', L[1]!, w.owner[1] === null ? 'free' : `${N[w.owner[1]]} has it`)
      + list('la', 17, 120, 31, 'you', ops(plan(w.same, 0), w.pc[0], w.asleep[0])) + list('lb', 83, 120, 31, 'dns', ops(plan(w.same, 1), w.pc[1], w.asleep[1]))
  },
}
export const mount = play(ui)
