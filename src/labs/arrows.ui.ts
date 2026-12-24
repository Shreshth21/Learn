import { cosine, dot, gap, len, type V } from './arrows'
import { play, type State, type Ui } from './play'
import { note, put } from './scene'

interface S extends State { b: V; back: boolean }
const A: V = [3, 4], f = (x: number) => String(Math.round(x * 100) / 100), two = (x: number) => (Math.round(x * 100) / 100 || 0).toFixed(2), n = (x: number) => (x < 0 ? `(−${-x})` : String(x))
const arrow = ([x, y]: V, tone: string, name: string) => {
  const l = len([x, y]); if (!l) return `<circle r="0.35" fill="var(--${tone})"/>`
  const ux = x / l, uy = y / l, bx = x - ux * 0.9, by = y - uy * 0.9
  return `<path class="ar" stroke="var(--${tone})" d="M0 0L${bx} ${-by}"/><path fill="var(--${tone})" d="M${x} ${-y}L${bx - uy * 0.62} ${-(by + ux * 0.62)}L${bx + uy * 0.62} ${-(by - ux * 0.62)}Z"/><text x="${x + ux * 1.05 - uy * 0.35}" y="${-(y + uy * 1.05 + ux * 0.35) + 0.4}" fill="var(--${tone}-t)">${name}</text>`
}

export const ui: Ui<S> = {
  h: 336,
  start: () => ({ b: [4, 3], back: false, say: 'Two texts as arrows. They point in nearly the same direction, so they’re very similar. Move the green one.' }),
  dials: (s) => [{ id: 'x', label: 'Green, to the right', min: -8, max: 8, step: 1, value: s.b[0], text: String(s.b[0]).replace('-', '−') }, { id: 'y', label: 'Green, up', min: -8, max: 8, step: 1, value: s.b[1], text: String(s.b[1]).replace('-', '−') }],
  keys: () => [{ id: 'reset', text: 'Start over', tone: 'quiet' }],
  act: (s, id, v) => {
    if (id === 'reset') return ui.start()
    if (id === 'turn') return { b: [4, -3], back: true, say: 'A right angle: 12 − 12 = 0. Nothing in common. Go on turning until they point in opposite directions.' }
    const b: V = id === 'x' ? [v!, s.b[1]] : [s.b[0], v!], c = cosine(A, b), l = len(b), o: S = { b, back: s.back, say: '' }
    if (c === null) return { ...o, say: 'No length, no direction. There’s nothing to compare.' }
    if (c > 0.9999 && l === 10) return { ...o, won: `Twice as long, and the similarity is still 1. The tips are ${f(gap(A, b))} apart, but cosine similarity doesn’t care. It only asks whether two arrows point the same way, and that’s where the meaning is.`, after: ['turn', 'Now turn it away'] }
    if (c > 0.9999) return { ...o, say: l === 5 ? 'Now they’re the same arrow. Similarity 1, distance 0.' : `The same direction, so the similarity is 1. The green one is ${f(l / 5)} times as long. Make it exactly 2.` }
    if (c < -0.9999) return { ...o, say: 'Exactly opposite: −1. With real texts that’s rare, because even very different ones have something in common.' }
    return { ...o, say: Math.abs(c) < 0.005 ? 'A right angle. The similarity is 0.' : l > 9 && l < 11 ? `About twice as long, but it points somewhere else: ${two(c)}.` : c > 0.99 ? 'Very close to the same direction, but not quite.' : c < 0 ? `They point away from each other: ${two(c)}.` : `The angle between them is ${Math.round((Math.acos(c) * 180) / Math.PI)} degrees, and that gives ${two(c)}.` }
  },
  view: ({ b }) => {
    const c = cosine(A, b), g = Array.from({ length: 21 }, (_, i) => i - 10)
    return put('p', 50, 10, `<svg viewBox="-10 -10 20 20" role="img" aria-label="Blue arrow to 3, 4 and green arrow to ${b[0]}, ${b[1]}">${g.map((i) => `<path class="${i ? 'g' : 'ax'}" d="M${i} -10V10M-10 ${i}H10"/>`).join('')}${arrow(A, 'you', 'A')}${arrow(b, 'srv', 'B')}</svg>`, 'plane top')
      + put('r', 28, 292, `<b>${c === null ? '?' : two(c).replace('-', '−')}</b><br>similarity`, 'note result') + put('d', 72, 292, `<b>${two(gap(A, b))}</b><br>distance`, 'note result')
      + note('f', 50, 326, `(3 × ${n(b[0])} + 4 × ${n(b[1])}) ÷ (5 × ${f(len(b))})${c === null ? '' : ` = ${n(dot(A, b)).replace(/[()]/g, '')} ÷ ${f(5 * len(b))}`}`, 'mono')
  },
}
export const mount = play(ui)
