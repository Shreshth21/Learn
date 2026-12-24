import { canRun, expire, fresh, step, type Who, type World } from './fence'
import { play, type State, type Ui } from './play'
import { chip, list, note, ops, place } from './scene'

interface S extends State { w: World }
const N = ['Server A', 'Server B'], STEPS = ['take the lock', 'write prices']
const begin = (checks: boolean, say: string): S => ({ w: fresh(checks), say })

export const ui: Ui<S> = {
  h: 316,
  start: () => begin(false, 'Prices change all the time, and each server writes the ones it knows. Only the owner of the lock may write. Who goes first?'),
  keys: ({ w }) => [
    ...([0, 1] as const).map((t) => ({ id: `r${t}`, text: w.servers[t].pc === 2 ? `${N[t]} is done` : `Run ${N[t]}`, tone: t ? ('dns' as const) : undefined, off: !canRun(w, t) })),
    { id: 'wait', text: '30 seconds pass', tone: 'quiet', off: w.lock === null }, { id: 'reset', text: 'Start over', tone: 'quiet', off: w.last === 32 },
    { id: 'all', group: 'The storage', text: 'Storage takes everything', on: !w.checks }, { id: 'check', group: 'The storage', text: 'Storage checks the number', on: w.checks },
  ],
  act: ({ w }, id) => {
    if (id === 'all') return begin(false, 'The storage takes every write, whoever it comes from.')
    if (id === 'check') return begin(true, 'The storage remembers the highest number it has seen, and refuses anything lower. Try the same again.')
    if (id === 'reset') return begin(w.checks, 'From the beginning. The lock is free.')
    if (id === 'wait') { const o = w.lock!; return { w: expire(w), say: `${N[o]} froze for 30 seconds. Its lock has run out and is free again. ${N[o]} doesn’t know that.` } }
    const t = (id === 'r1' ? 1 : 0) as Who, o = (1 - t) as Who, n = step(w, t), me = n.servers[t], other = n.servers[o], late = w.lock !== t
    if (n.spoiled && !w.spoiled) return { w: n, say: '', won: `${N[t]} woke up and carried on, sure that it still had the lock. Now the old prices are stored, and the new ones are gone. The lock did nothing wrong. It can’t reach into a frozen server. Whoever stores the data has to check as well.`, after: ['check', 'Let the storage check the number'] }
    if (me.end === 'refused') return { w: n, say: `Refused. The storage has already seen number ${w.store!.token}, and ${N[t]} comes with ${me.token}. The new prices are safe, although two servers thought they had the lock.` }
    if (me.end === 'wrote') return { w: n, say: !late ? `${N[t]} writes with number ${me.token} and gives the lock back.${other.pc === 1 ? ` ${N[o]} still believes that it has the lock.` : ' All as planned.'}` : other.pc === 1 ? `${N[t]} is late, but ${N[o]} hasn’t written yet. Its newer prices will still come on top. That was luck.` : `${N[t]} was late, and wrote without having the lock. Nobody else had taken it, so nothing happened. This time.` }
    return { w: n, say: `${N[t]} has the lock for 30 seconds, and the number ${me.token} with it.${other.pc === 1 ? ` ${N[o]} is still asleep, and thinks the lock is its own.` : ''}` }
  },
  view: ({ w }) => {
    const x = [19, 81], tone = ['you', 'dns'] as const
    return ([0, 1] as const).map((t) => place(`s${t}`, x[t]!, 48, 'server', tone[t], N[t]!) + list(`l${t}`, x[t]!, 100, 32, tone[t], w.servers[t].pc === 2 ? STEPS.map((s) => [s, 'done']) : ops(STEPS, w.servers[t].pc, w.servers[t].pc === 0 && w.lock !== null))
      + (w.servers[t].token === null ? '' : chip(`n${t}`, x[t]!, 202, w.servers[t].end === 'refused' ? `${w.servers[t].token} refused` : w.servers[t].pc === 1 && w.lock !== t ? `${w.servers[t].token}, too late` : `number ${w.servers[t].token}`, w.servers[t].end === 'refused' || (w.servers[t].pc === 1 && w.lock !== t) ? 'bad' : tone[t]))).join('')
      + place('k', 50, 48, 'lock', w.lock === null ? 'mid' : 'lock', 'Lock', w.lock === null ? 'free' : `held by ${'AB'[w.lock]}`)
      + place('d', 50, 240, 'db', w.spoiled ? 'bad' : w.store ? 'srv' : 'mid', 'Price list', w.store ? `from ${'AB'[w.store.by]}, number ${w.store.token}` : 'yesterday’s')
      + (w.spoiled ? note('bad', 50, 302, 'the newer prices are lost', 'bad') : '')
  },
}
export const mount = play(ui)
