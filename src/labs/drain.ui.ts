import { EVERY, fresh, notReady, off, tick, type World } from './drain'
import { play, type State, type Ui } from './play'
import { chip, cube, note, place, put, wires } from './scene'

interface S extends State { w: World }
const Y = [50, 147, 244], B = 1

export const ui: Ui<S> = {
  h: 354,
  start: () => ({ w: fresh(), say: 'Server B needs an update. It’s busy right now, like the others. Every second, a new request comes in.' }),
  keys: ({ w }) => [
    { id: 'tick', text: 'One second passes' }, { id: 'reset', text: 'Start over', tone: 'quiet', off: w.t === 0 && w.servers[B]!.up && w.servers[B]!.ready },
    { id: 'no', text: 'B says “not ready”', tone: 'quiet', off: !w.servers[B]!.ready }, { id: 'off', text: 'Switch B off', tone: 'dns', off: !w.servers[B]!.up },
  ],
  act: ({ w }, id) => {
    if (id === 'reset') return ui.start()
    const b = w.servers[B]!
    if (id === 'no') return { w: notReady(w, B), say: 'B tells the next health check that it’s not ready. It still works on everything it gets. The balancer doesn’t know yet.' }
    if (id === 'off') {
      const n = off(w, B)
      if (!n.failed && !b.on && !b.jobs.length) return { w: n, say: '', won: 'B is off, and not one request failed. First it stopped getting new work, then it finished what it had, and only then did it go. That’s called draining, and it’s what a careful deploy does with every server.' }
      return { w: n, say: `${b.jobs.length ? `B had ${b.jobs.length === 1 ? 'a request' : `${b.jobs.length} requests`} in hand. ${b.jobs.length === 1 ? 'It’s' : 'They’re'} broken off.` : 'B was empty just now.'}${b.on ? ' And the balancer still thinks B is fine, so it will keep sending.' : ''}` }
    }
    const n = tick(w), m = n.servers[B]!, lost = n.failed - w.failed
    if (lost) return { w: n, say: 'The balancer sent a request to B, and nobody was there. It failed.' }
    if (b.on && !m.on) return { w: n, say: `Two failed checks in a row. The balancer takes B off its list.${m.jobs.length ? ` But B still has ${m.jobs.length} in hand.` : ''}` }
    if (!m.up) return { w: n, say: m.on ? 'B is off, and still on the balancer’s list.' : `B is off and off the list. ${n.failed} ${n.failed === 1 ? 'request' : 'requests'} failed on the way. Start over, and do it without any.` }
    if (!m.on && !m.jobs.length) return { w: n, say: 'B gets nothing new, and has finished everything.' }
    if (!m.ready && m.on) return { w: n, say: m.bad ? 'One failed check. The balancer wants to see two before it believes it.' : 'The balancer hasn’t checked yet, so B still gets work.' }
    return { w: n, say: !m.on ? 'B gets nothing new, and is finishing what it has.' : 'Each request takes three seconds. The balancer goes round: A, B, C.' }
  },
  view: ({ w }) => wires(352, Y.map((y, i) => { const s = w.servers[i]!; return [20, 144, 52, y, !s.on ? 'off' : s.up ? 'srv' : 'bad'] as [number, number, number, number, string] }))
    + place('lb', 15, 150, 'split', 'lock', 'Balancer') + Y.map((y, i) => { const s = w.servers[i]!; return place(`s${i}`, 57, y, 'server', !s.up ? 'mid' : 'srv', `Server ${'ABC'[i]}`, !s.up ? 'off' : s.on ? (s.ready ? 'in use' : 'not ready') : 'no new work', s.up ? '' : 'dim') + s.jobs.map((j, k) => cube(`j${i}-${w.t + j}-${k}`, 77 + k * 10, y - 4, j, 'you', 's')).join('') }).join('')
    + (w.failed ? chip('f', 15, 40, `${w.failed} failed`, 'bad') : note('f0', 15, 40, 'none failed', 'good'))
    + put('n', 50, 316, `Next health check in ${EVERY - (w.t % EVERY)} s. Numbers: seconds left`, 'note top', 92),
}
export const mount = play(ui)
