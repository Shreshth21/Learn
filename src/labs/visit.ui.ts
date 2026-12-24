import { play, type State, type Ui } from './play'
import { chip, lane, note, place, put, wires } from './scene'
import { total, trips, type Copy, type Trip } from './visit'

interface S extends State { rtt: number; known: boolean; open: boolean; copy: Copy; /** Half a trip each. -1 means not sent yet. */ at: number }
const OUT = { dns: 'Which address?', tcp: 'SYN', tls: 'Client hello', get: 'GET /' }, BACK = { dns: '203.0.113.10', tcp: 'SYN-ACK', tls: 'Certificate', get: '200 OK' }
const NAME = { dns: 'DNS', tcp: 'TCP', tls: 'TLS', get: 'Request' }, TONE = { dns: 'dns', tcp: 'you', tls: 'lock', get: 'srv' } as const, MAX = 3 * 200 + 100
const now = (s: S) => trips(s.rtt, s.known, s.open, s.copy)
const far = (s: S) => 46 + ((s.rtt - 10) / 190) * 40
const ready = (s: S, say: string): S => ({ ...s, at: -1, won: undefined, auto: undefined, say })

const end = (s: S): S => {
  const t = now(s), ms = total(t)
  if (!t.length) return { ...s, auto: undefined, won: `0 round trips. The page was already here, so the distance stopped mattering. ${s.rtt > 100 ? 'The server is far away, and it made no difference.' : 'Move the server as far away as you like and it stays at 0.'} Everything else only makes the trips fewer or shorter.`, say: '' }
  const n = t.filter((x) => x.what !== 'dns').length
  return { ...s, auto: undefined, say: s.copy === 'ask' ? `${ms} ms. The copy was fine, but the browser had to ask, and asking is a full round trip.` : n === 1 ? `${ms} ms. With the connection still open, only the request is left. That’s still one round trip, so more than ${s.rtt} ms.` : `${ms} ms: ${n} round trips to the server${s.known ? '' : ' and a DNS lookup'}. One round trip is ${s.rtt} ms, so that’s the time to beat.` }
}
const bar = (t: Trip[], done: number) => t.slice(0, done).map((x) => `<i class="k-${TONE[x.what]}" style="width:${(x.ms / MAX) * 100}%">${x.ms / MAX > 0.2 ? NAME[x.what] : ''}</i>`).join('')

export const ui: Ui<S> = {
  h: 292,
  start: () => ({ rtt: 40, known: false, open: false, copy: 'none', at: -1, say: 'One round trip takes 40 ms. Load the page and count how many it needs.' }),
  dials: (s) => [{ id: 'rtt', label: 'Distance: one round trip takes', min: 10, max: 200, step: 10, value: s.rtt, text: `${s.rtt} ms` }],
  keys: (s) => [
    { id: 'load', text: 'Load the page', off: s.at >= 0 && !!s.auto },
    { id: 'first', group: 'Visit', text: 'First visit', on: !s.known && !s.open }, { id: 'known', group: 'Visit', text: 'Address known', on: s.known && !s.open }, { id: 'open', group: 'Visit', text: 'Still connected', on: s.open },
    { id: 'none', group: 'Copy of the page', text: 'No copy', on: s.copy === 'none' }, { id: 'ask', group: 'Copy of the page', text: 'Copy, ask first', on: s.copy === 'ask' }, { id: 'fresh', group: 'Copy of the page', text: 'Fresh copy', on: s.copy === 'fresh' },
  ],
  act: (s, id, v) => {
    if (id === 'rtt') return ready({ ...s, rtt: v! }, v! < 40 ? 'Closer, so every trip is shorter. Does the number of trips change?' : v! > 40 ? 'Further away. Every trip takes longer.' : 'One round trip takes 40 ms.')
    if (id === 'first') return ready({ ...s, known: false, open: false }, 'A first visit: nothing is known yet.')
    if (id === 'known') return ready({ ...s, known: true, open: false }, 'The address is remembered from last time. The connection isn’t open.')
    if (id === 'open') return ready({ ...s, known: true, open: true }, 'The connection from last time is still open.')
    if (id === 'none') return ready({ ...s, copy: 'none' }, 'The browser has nothing stored.')
    if (id === 'ask') return ready({ ...s, copy: 'ask' }, 'The browser has a copy, but it was told to check before using it: no-cache.')
    if (id === 'fresh') return ready({ ...s, copy: 'fresh' }, 'The browser has a copy that’s good for an hour: max-age=3600. Load the page.')
    const t = now(s)
    if (id === 'load') return t.length ? { ...ready(s, ''), at: 0, auto: 620, say: say(t[0]!, 0, s) } : end({ ...ready(s, ''), at: 0 })
    const at = s.at + 1
    return at >= t.length * 2 ? end({ ...s, at }) : { ...s, at, auto: 620, say: say(t[at >> 1]!, at % 2, s) }
  },
  view: (s) => {
    const x = far(s), t = now(s), i = s.at < 0 ? -1 : s.at >> 1, m = i >= 0 && i < t.length ? t[i]! : null, back = s.at % 2 === 1, dns = m?.what === 'dns'
    const text = m && (back ? (m.what === 'get' && s.copy === 'ask' ? '304, still fine' : BACK[m.what]) : OUT[m.what]), done = s.at < 0 ? 0 : Math.min(t.length, (s.at + 1) >> 1), ms = total(t.slice(0, done))
    return wires(292, [[15, 128, 46, 48, s.open || s.known ? 'off' : dns ? 'dns' : '']]) + lane('road', 15, x, 128)
      + place('you', 13, 134, 'laptop', 'you', 'You', s.copy === 'none' ? '' : 'has a copy') + place('dns', 46, 48, 'book', 'dns', 'DNS', '', s.known ? 'dim' : '') + place('srv', x, 134, 'server', 'srv', 'Server')
      + (m ? (dns ? chip('msg', back ? 24 : 31, back ? 98 : 84, text!, back ? 'dns' : 'you') : chip('msg', back ? 36 : Math.max(32, x - 14), 128, text!, back ? TONE[m.what] : 'you')) : '')
      + note('trip', 80, 42, `Round trip ${s.rtt} ms`)
      + put('bar', 50, 208, `<p><b>${ms} ms</b>${s.at >= 0 && !s.auto ? ` <span>${t.length ? 'from pressing Enter to having the page' : 'the page was already here'}</span>` : ''}</p><div>${bar(t, done)}<u style="left:${(s.rtt / MAX) * 100}%"></u></div>`, 'timebar top', 91)
  },
}
const say = (t: Trip, back: number, s: S) => (t.what === 'dns' ? (back ? 'DNS answers: 40 ms.' : 'First: which address belongs to this name?') : t.what === 'tcp' ? (back ? `TCP says yes: ${s.rtt} ms more.` : 'Open a connection.') : t.what === 'tls' ? (back ? `A certificate comes back: ${s.rtt} ms more.` : 'Agree on a key.') : back ? (s.copy === 'ask' ? 'Not changed, so no body.' : 'The server built the page in 60 ms, and here it comes.') : s.copy === 'ask' ? '“Has it changed since my copy?”' : 'Only now does it ask for the page.')
export const mount = play(ui)
