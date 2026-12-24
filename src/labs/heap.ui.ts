import { fresh, KEPT, request, used, type Heap } from './heap'
import { play, type State, type Ui } from './play'
import { cube, note, pit } from './scene'

interface S extends State { h: Heap; leak: boolean; left: number }
const begin = (leak: boolean, say: string): S => ({ h: fresh(), leak, left: 0, say })

const one = (s: S): S => {
  const { heap: h, cleaned } = request(s.h, s.leak), left = s.left - 1, f = h.floor.at(-1) ?? 0, n: S = { ...s, h, left: h.out ? 0 : left, auto: undefined, won: undefined, after: undefined }
  if (h.out) return { ...n, say: '', won: `OutOfMemoryError. The collector ran every time and did its job. But it can only throw away what nothing points to, and your list still points to ${f} objects. A leak in Java is something you forgot to let go of.`, after: ['tidy', 'Now without the list'] }
  if (left > 0) n.auto = cleaned ? 900 : 360
  return { ...n, say: cleaned ? (s.leak ? `The heap was full, so the collector ran. ${f} objects are still in the list and had to stay.` : 'The heap was full, so the collector ran. Nothing pointed to the old objects, so all of them went.') : s.leak ? `A request made 4 objects. Your list holds on to ${KEPT} of them.` : 'A request made 4 objects and finished. Nobody needs them any more.' }
}

export const ui: Ui<S> = {
  h: 262,
  start: () => begin(false, 'Each request makes 4 objects, and they’re garbage as soon as it’s done. There’s room for 24.'),
  keys: (s) => [
    { id: 'one', text: 'Handle a request', off: s.h.out || s.left > 0 }, { id: 'ten', text: 'Handle 10', tone: 'quiet', off: s.h.out || s.left > 0 }, { id: 'reset', text: 'Start over', tone: 'quiet', off: !s.h.requests },
    { id: 'tidy', group: 'Your code', text: 'Forget each order', on: !s.leak }, { id: 'leak', group: 'Your code', text: 'Keep them in a list', on: s.leak },
  ],
  act: (s, id) => {
    if (id === 'tidy') return begin(false, 'Your code uses an order and forgets it. Handle a lot of them.')
    if (id === 'leak') return begin(true, 'Your code adds part of every order to a static list. “Just a small cache.”')
    if (id === 'reset') return begin(s.leak, 'A clean start.')
    const n = one({ ...s, left: id === 'ten' ? 10 : id === 'one' ? 1 : s.left })
    return !n.auto && !n.won && !n.leak && n.h.requests >= 10 ? { ...n, say: `${n.h.requests} requests, ${n.h.requests * 4} objects, and the heap is fine. Making garbage isn’t the problem.` } : n
  },
  view: ({ h, leak }) => pit('heap', 50, 32, 91, 132, '')
    + h.slots.map((x, i) => (x ? cube(`o${i}`, 10.5 + (i % 8) * 11.3, 56 + Math.floor(i / 8) * 41, '', x === 'live' ? 'you' : 'mid', 's') : '')).join('')
    + note('u', 50, 16, `The heap: ${used(h)} of ${h.size} in use`, 'strong')
    + note('k', 50, 182, leak ? 'Blue: in your list. Grey: garbage' : 'Grey: garbage, nothing points to it')
    + note('f', 50, 204, h.floor.length ? 'Still in use after each clean-up:' : 'The collector hasn’t run yet')
    + h.floor.slice(-7).map((f, i, a) => cube(`fl${Math.max(0, h.floor.length - 7) + i}`, 50 + (i - (a.length - 1) / 2) * 11, 234, f, f > 16 ? 'bad' : f ? 'you' : 'srv', 's')).join(''),
}
export const mount = play(ui)
