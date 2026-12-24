import { step, whole } from './chain'
import { play, type State, type Ui } from './play'
import { cube, note, put } from './scene'

interface S extends State { p: number; n: number; check: boolean }
const P = [0.9, 0.95, 0.97, 0.98, 0.99, 0.995, 0.999], N = [1, 2, 5, 10, 15, 20, 30], pct = (x: number) => `${+(x * 100).toFixed(x > 0.99 ? 2 : 1)}%`

export const ui: Ui<S> = {
  h: 306,
  start: () => ({ p: 1, n: 5, check: false, say: 'Twenty steps, and each one works 95% of the time. That sounds good. But all of them have to work, and that happens in only 36 of 100 runs.' }),
  dials: (s) => [{ id: 'p', label: 'Each step works', min: 0, max: P.length - 1, step: 1, value: s.p, text: pct(P[s.p]!) }, { id: 'n', label: 'Steps', min: 0, max: N.length - 1, step: 1, value: s.n, text: String(N[s.n]) }],
  keys: (s) => [{ id: 'c0', group: 'After each step', text: 'Just go on', on: !s.check }, { id: 'c1', group: 'After each step', text: 'Check, and retry once', on: s.check }],
  act: (s, id, v) => {
    const n: S = { p: id === 'p' ? v! : id === 'back' ? 1 : s.p, n: id === 'n' ? v! : s.n, check: id === 'c1' || id === 'back' ? true : id === 'c0' ? false : s.check, say: '' }, p = P[n.p]!, k = N[n.n]!, w = whole(p, k, n.check), r = Math.round(w * 100)
    if (w > 0.9 && k >= 20) return n.check
      ? { ...n, won: `${r} of 100 runs, with steps that work ${pct(p)} of the time. A check after each step turns that into ${pct(step(p, true))}, because it has to fail twice in a row. Tests, a compiler, a second look at the data: that’s what makes long agents possible.` }
      : { ...n, won: `${r} of 100. But each step has to work ${pct(p)} of the time, and hardly any real step is that good. Mistakes multiply, so small ones count. There’s a cheaper way.`, after: ['back', 'Back to 95%, with checks'] }
    if (w > 0.9) return { ...n, say: `${r} of 100, but with only ${k} ${k === 1 ? 'step' : 'steps'}. That’s the simplest fix, if the job allows it. Now get there with 20.` }
    return { ...n, say: `${pct(p)} ${n.check ? `becomes ${pct(step(p, true))} with a retry. ` : ''}${k === 1 ? 'for one step' : `for each of ${k} steps`}: ${r} of 100 runs get to the end.` }
  },
  view: (s) => {
    const p = P[s.p]!, k = N[s.n]!, r = Math.round(whole(p, k, s.check) * 100)
    return note('t', 50, 16, k === 1 ? 'One step' : `${k} steps, and every one has to work`) + Array.from({ length: k }, (_, i) => { const row = Math.floor(i / 10), c = Math.min(10, k - row * 10); return cube(`s${i}`, 50 + ((i % 10) - (c - 1) / 2) * 9, 46 + row * 32, i + 1, s.check ? 'you' : 'srv', 's') }).join('')
      + put('r', 50, 158, `<b>${r}</b> of 100 runs reach the goal`, 'note result') + put('d', 50, 182, Array.from({ length: 100 }, (_, i) => `<i class="${i < r ? 'on' : ''}"></i>`).join(''), 'dots top', 88)
      + note('f', 50, 284, `${step(p, s.check).toFixed(4).replace(/0+$/, '').replace(/\.$/, '')} multiplied ${k} ${k === 1 ? 'time' : 'times'} = ${whole(p, k, s.check).toFixed(2)}`, 'mono')
  },
}
export const mount = play(ui)
