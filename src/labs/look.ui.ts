import { KEYS, RIGHT, shares } from './look'
import { play, type State, type Ui } from './play'
import { put } from './scene'

interface S extends State { a: number; l: number }
const rad = (d: number) => (d * Math.PI) / 180, pct = (x: number) => `${Math.round(x * 100)}%`, top = (w: number[]) => w.indexOf(Math.max(...w))
const line = (angle: number, len: number, tone: string, wide: number) => `<path stroke="var(--${tone})" stroke-width="${wide}" stroke-linecap="round" d="M0 0L${(Math.cos(rad(angle)) * len).toFixed(2)} ${(-Math.sin(rad(angle)) * len).toFixed(2)}"/><circle cx="${(Math.cos(rad(angle)) * len).toFixed(2)}" cy="${(-Math.sin(rad(angle)) * len).toFixed(2)}" r="${wide * 1.5}" fill="var(--${tone})"/>`

export const ui: Ui<S> = {
  h: 372,
  start: () => ({ a: 170, l: 1, say: 'Each word has an arrow that says what it offers. The blue arrow is the question of “it”. Right now it asks nothing in particular, and looks a little at everything.' }),
  dials: (s) => [{ id: 'a', label: 'Turn the question', min: 0, max: 355, step: 5, value: s.a, text: `${s.a}°` }, { id: 'l', label: 'How strong it is', min: 0, max: 8, step: 1, value: s.l, text: String(s.l) }],
  keys: () => [{ id: 'reset', text: 'Start over', tone: 'quiet' }],
  act: (s, id, v) => {
    if (id === 'reset') return ui.start()
    const n: S = { a: id === 'a' ? v! : s.a, l: id === 'l' ? v! : s.l, say: '' }, w = shares(n.a, n.l), t = top(w), k = KEYS[t]!.word
    if (w[RIGHT]! >= 0.8) return { ...n, won: `${pct(w[RIGHT]!)} on “animal”. Now “it” takes in what “animal” means. All you did was turn an arrow until it matched. That’s attention: compare, and turn the matches into shares. In a real model, training turns the arrows, and there are hundreds of directions.` }
    if (n.l === 0) return { ...n, say: 'No strength, no opinion: every word gets the same 20%.' }
    if (t === RIGHT) return { ...n, say: `“animal” is ahead with ${pct(w[t]!)}. ${n.l < 5 ? 'The direction is good. A stronger question makes the difference bigger.' : 'Turn it a little closer.'}` }
    return { ...n, say: n.l < 3 ? `The most goes to “${k}”, but only ${pct(w[t]!)}. A stronger question would be more decided.` : `“it” looks at “${k}”, with ${pct(w[t]!)}. ${k === 'street' ? 'But a street doesn’t get tired. ' : ''}Turn it on.` }
  },
  view: (s) => {
    const w = shares(s.a, s.l), t = top(w)
    return put('s', 50, 12, 'The animal was too tired to cross the street, so <i>it</i> …', 'note top strong', 94)
      + put('p', 50, 54, `<svg viewBox="-12.500 -11 25 22" role="img" aria-label="The question points to ${s.a} degrees">${KEYS.map((k, i) => `${line(k.angle, 7, i === t ? 'srv' : 'mid', 0.38)}<text x="${(Math.cos(rad(k.angle)) * 9.3).toFixed(2)}" y="${(-Math.sin(rad(k.angle)) * 8.7 + 0.4).toFixed(2)}" fill="var(--${i === t ? 'srv-t' : 'text2'})">${k.word}</text>`).join('')}${line(s.a, 2 + s.l * 0.6, 'you', 0.62)}</svg>`, 'plane wide top')
      + put('b', 50, 286, KEYS.map((k, i) => `<div><i><u class="k-${i === t ? 'srv' : 'mid'}" style="transform:scaleY(${w[i]!.toFixed(3)})"></u></i><b>${pct(w[i]!)}</b><span>${k.word}</span></div>`).join(''), 'cols top', 92)
  },
}
export const mount = play(ui)
