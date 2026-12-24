import { FILES, fate, nth, PARTS, stalled, type V } from './lanes'
import { play, type State, type Ui } from './play'
import { note, pit, put } from './scene'

interface S extends State { v: V; lost: number | null }
const F = 'ABCDEF', Y = (f: number) => 60 + f * 45, X = (p: number) => 72 - p * 21
const about = { 1: 'HTTP/1.1: six connections, one for each file. Press a packet to lose it.', 2: 'HTTP/2: one connection, and the files take turns on it. Press a packet to lose it.', 3: 'HTTP/3: one connection that knows the files are separate. Press a packet to lose it.' } as const

export const ui: Ui<S> = {
  h: 350,
  start: () => ({ v: '1', lost: null, say: about[1] }),
  keys: (s) => [{ id: 'again', text: 'Send it again', off: s.lost === null }, { id: 'v1', group: 'Version', text: 'HTTP/1.1', on: s.v === '1' }, { id: 'v2', group: 'Version', text: 'HTTP/2', on: s.v === '2' }, { id: 'v3', group: 'Version', text: 'HTTP/3', on: s.v === '3' }],
  act: (s, id) => {
    if (id[0] === 'v') { const v = id[1] as V; return { v, lost: null, say: about[v] } }
    if (id === 'again') return { ...s, lost: null, won: undefined, after: undefined, say: 'It arrives after all, and everything that waited moves on. Lose another one.' }
    const lost = +id.slice(1), w = stalled(s.v, lost), n: S = { v: s.v, lost, say: '' }, me = F[lost % FILES]
    if (w.length === FILES) return { ...n, won: `One packet, and all six files stop. The rest has arrived, but TCP sees a single line of bytes and hands over nothing until the gap is filled. It doesn’t know that ${me} has nothing to do with the others.`, after: ['v3', 'Now lose one with HTTP/3'] }
    if (s.v === '2') return { ...n, say: `${w.length === 1 ? `Only ${me} waits` : `${w.map((f) => F[f]).join(', ')} wait`}, because this packet was near the end. What if an early one is lost?` }
    return { ...n, say: s.v === '1' ? `Only ${me} waits. The other five have their own connections. That’s robust, but six connections also need six handshakes.` : `Only ${me} waits. The packets of the other files have nothing to do with it, and QUIC knows that.` }
  },
  view: (s) => {
    let o = note('h1', 50, 15, 'Packets fly to the right. The browser is there')
    o += s.v === '2' ? pit('one', 50, 36, 91, 274) : Array.from({ length: FILES }, (_, f) => pit(`w${f}`, 50, Y(f) - 20, 91, 40, '', s.lost !== null && stalled(s.v, s.lost).includes(f) ? 'warn' : '')).join('')
    for (let f = 0; f < FILES; f++) {
      const st = s.lost !== null && stalled(s.v, s.lost).includes(f)
      o += note(`n${f}`, 11, Y(f), F[f]!, 'strong') + note(`z${f}`, 88, Y(f), s.lost === null ? '' : st ? 'waits' : 'ready', st ? 'bad' : 'good')
      for (let p = 0; p < PARTS; p++) {
        const x = s.lost === null ? null : fate(s.v, s.lost, f, p), id = nth(f, p)
        o += put(`b${id}`, X(p), Y(f), `<button type="button" data-do="p${id}" aria-label="Lose packet ${p + 1} of file ${F[f]}${x === 'held' ? ', arrived and waiting' : x === 'lost' ? ', lost' : ''}"><i class="k-${x === 'lost' ? 'bad' : x === 'held' ? 'mid' : 'srv'}">${x === 'lost' ? 'lost' : x === 'held' ? 'held' : `${F[f]}${p + 1}`}</i></button>`, 'packet')
      }
    }
    return o + note('v', 50, 330, s.v === '2' ? 'One TCP connection for all six' : s.v === '1' ? 'Six TCP connections' : 'One QUIC connection with six streams')
  },
}
export const mount = play(ui)
