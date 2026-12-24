import { done, isTrue, next, START } from './guess'
import { play, type State, type Ui } from './play'
import { chip, esc, put } from './scene'

interface S extends State { text: string[]; back: 1 | 3 }
const NAMES = ['france', 'italy', 'japan', 'paris', 'rome', 'tokyo'], cap = (w: string, i = 1) => (i === 0 || NAMES.includes(w) ? w[0]!.toUpperCase() + w.slice(1) : w), said = (t: string[]) => `${t.map(cap).join(' ')}.`
const pct = (x: number) => `${Math.round(x * 100)}%`

export const ui: Ui<S> = {
  h: 320,
  start: () => ({ text: START, back: 1, say: 'It looks at the last word, “of”, and knows what came after it. Pick one.' }),
  keys: (s) => [
    { id: 'top', text: 'Take the likeliest', off: done(s.text, s.back) }, { id: 'reset', text: 'Start over', tone: 'quiet', off: s.text.length === START.length },
    { id: 'b1', group: 'It looks back', text: '1 word back', on: s.back === 1 }, { id: 'b3', group: 'It looks back', text: '3 words back', on: s.back === 3 },
  ],
  act: (s, id) => {
    if (id === 'b1') return { text: START, back: 1, say: 'It only looks at the last word again.' }
    if (id === 'b3') return { text: START, back: 3, say: 'Now it looks at the last three words. Try to make it lie again.' }
    if (id === 'reset') return { text: START, back: s.back, say: 'From the beginning.' }
    const o = next(s.text, s.back), i = id === 'top' ? 0 : +id.slice(1), w = o[i]!, text = [...s.text, w.word], n: S = { text, back: s.back, say: '' }
    if (!done(text, s.back)) return { ...n, say: next(text, s.back).length > 1 ? `Now it sees “${cap(w.word)}”${s.back > 1 ? ' and the words before it' : ''}. What came after that?` : `After “${cap(w.word)}”, it has only ever seen “${cap(next(text, s.back)[0]!.word)}”.` }
    if (isTrue(text)) return { ...n, say: s.back === 3 ? `“${said(text)}” True again. “of ${cap(text[3]!)} is” was only ever followed by one word. Looking further back makes the guess better. It still doesn’t know what a capital is.` : `“${said(text)}” That’s true, by luck. It never checked. Start over and pick another country.` }
    return { ...n, won: `“${said(text)}” Perfect English, and wrong. ${w.n > 1 ? `“${cap(w.word)}” even was the likeliest word, because it had read it most often. ` : ''}Every single step was something it had read. Nothing in it knows what’s true.`, after: ['b3', 'Let it look back 3 words'] }
  },
  view: (s) => {
    const o = next(s.text, s.back), end = !o.length
    return put('w', 50, 16, s.text.map((w, i) => (i < START.length ? `<span>${cap(w, i)}</span>` : `<i>${cap(w, i)}</i>`)).join('') + (end ? '' : '<u></u>'), 'words top', 94)
      + (end ? chip('e', 50, 128, isTrue(s.text) ? 'True' : 'Not true', isTrue(s.text) ? 'srv' : 'bad', 'big') : put('o', 50, 66, o.map((x, i) => `<button type="button" data-do="w${i}" aria-label="${cap(x.word)}, ${pct(x.share)}"><u style="transform:scaleX(${x.share.toFixed(3)})"></u><b>${esc(cap(x.word))}</b><span>${pct(x.share)}</span></button>`).join(''), 'odds top', 84))
      + put('r', 50, 222, '<b>Everything it has ever read</b>The capital of France is Paris (twice).<br>The capital of Italy is Rome.<br>The capital of Japan is Tokyo.', 'read top', 94)
  },
}
export const mount = play(ui)
