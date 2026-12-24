import { ASK, DOC, FACT, search } from './chunks'
import { play, type State, type Ui } from './play'
import { chip, esc, note, put } from './scene'

interface S extends State { n: number; lap: boolean }

export const ui: Ui<S> = {
  h: 404,
  start: () => ({ n: 6, lap: false, say: 'The whole policy is one piece. The answer is in it, but so is everything else, and the model has to read it all.' }),
  dials: (s) => [{ id: 'n', label: 'Sentences per piece', min: 1, max: 6, step: 1, value: s.n, text: String(s.n) }],
  keys: (s) => [{ id: 'l0', group: 'Overlap', text: 'Cut clean', on: !s.lap }, { id: 'l1', group: 'Overlap', text: 'Overlap by one', on: s.lap }],
  act: (s, id, v) => {
    const n: S = { n: id === 'n' ? v! : s.n, lap: id === 'l1' ? true : id === 'l0' ? false : s.lap, say: '' }, r = search(n.n, n.lap)
    if (r.topic && !r.answered && n.lap) return { ...n, won: 'Missed again, even with an overlap. Another piece holds both sentences, but this one shares more words with the question and wins. So don’t send only the best piece. Take several.' }
    if (r.topic && !r.answered) return { ...n, won: `The search found the right passage. But the “10 days” were in the next piece, and the model never saw them. ${r.wrong ? 'Worse: it did see “28 days”, so it may well answer that. ' : ''}The mistake happened when the text was cut, long before the model read anything.`, after: ['l1', 'Let the pieces overlap'] }
    if (n.n === 6) return { ...n, say: 'One big piece. It has the answer, along with everything else. Imagine 40 pages.' }
    return { ...n, say: n.lap ? `Each piece also takes the first sentence of the next one. The answer is there now. The price: some sentences are stored twice.` : `Both sentences are in one piece, and the model can answer. That was luck: the cut fell in the right place. Try another size.` }
  },
  view: (s) => {
    const r = search(s.n, s.lap)
    return note('q', 50, 16, `“${ASK}”`, 'strong', 94)
      + put('p', 50, 44, r.pieces.map((p, i) => `<div class="${i === r.best ? 'hit' : ''}"><span>${r.scores[i]!.toFixed(2)}</span><p>${p.map((n, j) => `${s.lap && j === s.n ? '<s>' : ''}${n === FACT ? esc(DOC[n]!).replace('10 days', '<em>10 days</em>') : esc(DOC[n]!)}${s.lap && j === s.n ? '</s>' : ''}`).join(' ')}</p></div>`).join(''), 'paper top', 93)
      + chip('a', 50, 382, r.answered ? 'Model: “10 days at most.”' : r.wrong ? 'Model: “28 days”?' : 'Model: “It doesn’t say how many.”', r.answered ? 'srv' : 'bad')
  },
}
export const mount = play(ui)
