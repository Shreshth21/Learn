import { play, type State, type Ui } from './play'
import { answers, done, errors, fresh, ship, still, tick, type Probe, type World } from './rollout'
import { cube, meter, note, place, wires } from './scene'

interface S extends State { w: World; /** The most customers that got an error at once. */ worst: number }
const X = [11, 30.5, 50, 69.5, 89], WAIT = 1300
const begin = (probe: Probe, say: string): S => ({ w: fresh(probe), worst: 0, say })
const HELLO: Record<Probe, string> = {
  none: 'No probe. The cluster only sees whether a container runs.',
  live: 'Only a liveness probe. If a container doesn’t answer, it’s started again.',
  ready: 'Only a readiness probe. Whoever doesn’t answer gets no customers, and doesn’t count as finished.',
}

const go = (w: World, worst: number): S => {
  const e = errors(w), most = Math.max(worst, e), base: S = { w, worst: most, say: '' }, news = w.pods.filter((p) => p.version === w.target)
  if (!still(w)) return { ...base, auto: WAIT, say: w.tick === 0 ? `One more is started and one old one goes. ${w.pods.filter((p) => p.version !== w.target).length} old ones are left, and ${news.filter((p) => !p.running).length} new ones are starting.` : e ? `The new ones run, so they count as ready and get customers. But they don’t answer. ${e} of 100 people see an error, and the release goes on.` : 'The new ones answer, so the next old ones may go.' }
  if (!done(w)) return { ...base, say: '', won: 'The two new pods never said they’re ready. So they got no customers, and the cluster didn’t dare to remove more of the old ones. The release got stuck, and that’s the best thing that could happen. Readiness decides who gets customers. Liveness only restarts.', after: ['fix', 'Ship 2.1, which works'] }
  if (w.target === '2.0') return { ...base, say: w.probe === 'live' ? 'Everyone gets an error. The pods are restarted again and again, but after each restart they count as ready again. A restart doesn’t repair a mistake.' : 'All four pods run, all four count as ready, and nobody gets an answer. For the cluster, this release was a success.' }
  return { ...base, say: `${w.target} is everywhere${most ? `. On the way, up to ${most} of 100 people saw an error.` : ', and not one customer saw an error.'}` }
}

export const ui: Ui<S> = {
  h: 306,
  start: () => begin('none', 'Four copies of 1.8 are running. Version 2.0 has a mistake: it starts, but it never answers. You don’t know that yet.'),
  keys: ({ w, auto }) => [
    { id: 'ship', text: 'Ship 2.0', off: !!auto || w.target === '2.0' }, { id: 'back', text: 'Go back to 1.8', tone: 'dns', off: !!auto || w.target === '1.8' },
    { id: 'none', group: 'What the cluster asks your app', text: 'No probe', on: w.probe === 'none' }, { id: 'live', group: 'What the cluster asks your app', text: 'Liveness', on: w.probe === 'live' }, { id: 'ready', group: 'What the cluster asks your app', text: 'Readiness', on: w.probe === 'ready' },
  ],
  act: ({ w, worst }, id) => (id === 'none' || id === 'live' || id === 'ready' ? begin(id, `${HELLO[id]} Four copies of 1.8 are running.`) : id === 'ship' ? go(ship(w, '2.0'), 0) : id === 'back' ? go(ship(w, '1.8'), errors(w)) : id === 'fix' ? go(ship(w, '2.1'), 0) : go(tick(w), worst)),
  view: ({ w }) => {
    const e = errors(w)
    return wires(306, w.pods.filter((p) => p.ready).map((p) => [50, 94, X[p.slot]!, 148, answers(p.version) ? 'srv' : 'bad'] as [number, number, number, number, string]))
      + place('c', 50, 46, 'phone', 'you', 'Customers')
      + w.pods.map((p) => cube(`p${p.version}${p.slot}`, X[p.slot]!, 166, p.version, !p.running ? 'mid' : !answers(p.version) ? 'bad' : p.version === '1.8' ? 'srv' : 'you', p.running ? '' : 'ghost') + note(`n${p.slot}`, X[p.slot]!, 212, !p.running ? 'starting' : !p.ready ? 'not ready' : p.restarts ? `restart ${p.restarts}` : 'ready', p.ready && !answers(p.version) ? 'bad' : '')).join('')
      + meter('m', 50, 250, 93, e / 100, 'bad', 'Customers who get an error', `${e} of 100`)
  },
}
export const mount = play(ui)
