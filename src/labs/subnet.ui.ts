import { play, type State, type Ui } from './play'
import { icon, note, put } from './scene'
import { base, bits, size, smallest, together } from './subnet'

interface S extends State { p: number; a: number; b: number; /** They've seen a network that's too small. */ low: boolean }
const pct = (n: number) => 4 + (n / 256) * 92
const row = (n: number, p: number) => { const own = p - 24; return `<b>.${n}</b><span>${[...bits(n)].map((x, i) => `<i class="${i < own ? 'on' : ''}">${x}</i>`).join('')}</span>` }

export const ui: Ui<S> = {
  h: 290,
  start: () => ({ p: 24, a: 130, b: 190, low: false, say: 'A /24 holds all 256 addresses, so they’re neighbours for sure. How small can you make it?' }),
  dials: (s) => [{ id: 'p', label: 'Prefix', min: 24, max: 30, step: 1, value: s.p, text: `/${s.p}` }],
  keys: () => [],
  act: (s, id, v) => {
    if (id === 'near') return { p: 30, a: 120, b: 135, low: true, say: 'Only 15 apart now. Find the smallest network that holds both.' }
    if (id === 'back') return ui.start()
    const p = v!, ok = together(s.a, s.b, p), best = smallest(s.a, s.b), n: S = { ...s, p, won: undefined, after: undefined, low: s.low || !ok }
    if (!ok) return { ...n, say: `/${p}: ${size(p)} addresses. .${s.a} and .${s.b} are in different networks now, so they need a router to talk.` }
    if (p < best) return { ...n, say: `/${p}: ${size(p)} addresses, and both are inside. Can it be smaller?` }
    if (!n.low) return { ...n, say: `/${p}: ${size(p)} addresses, and both are inside. Is that the smallest? Go one further and see.` }
    return s.a === 130
      ? { ...n, say: '', won: '/26. It’s the smallest one because .130 and .190 share exactly their first two bits, and 24 + 2 is 26. The prefix alone decides who is a neighbour.', after: ['near', 'Now try .120 and .135'] }
      : { ...n, say: '', won: 'It takes the whole /24, though they’re only 15 apart. A network can only begin at a multiple of its own size, and .128 is a border at every size below 256. Close isn’t the same as together.', after: ['back', 'Back to .130 and .190'] }
  },
  view: (s) => {
    const from = base(s.a, s.p), n = size(s.p), ok = together(s.a, s.b, s.p), bf = base(s.b, s.p)
    return put('net', 50, 92, `<i class="k-lock" style="left:${(from / 256) * 100}%;width:${(n / 256) * 100}%"></i>${ok ? '' : `<i class="k-mid" style="left:${(bf / 256) * 100}%;width:${(n / 256) * 100}%"></i>`}`, 'street top', 92)
      + put('a', pct(s.a), 58, icon('laptop', 'you') , 'dev') + put('b', pct(s.b), 58, icon('phone', ok ? 'you' : 'mid'), 'dev')
      + note('la', pct(s.a), 20, `.${s.a}`, 'strong') + note('lb', pct(s.b), 20, `.${s.b}`, 'strong')
      + note('t0', 5, 134, '.0') + note('t1', 50, 134, '.128') + note('t2', 94, 134, '.255')
      + note('r', 50, 166, `The network of .${s.a}: .${from} to .${from + n - 1}`, 'strong')
      + put('ba', 50, 206, row(s.a, s.p), 'bits') + put('bb', 50, 246, row(s.b, s.p), 'bits') + note('bn', 50, 277, s.p === 24 ? 'The last number in bits. None belong to the network yet' : `Purple: the bits that belong to the network`)
  },
}
export const mount = play(ui)
