import { bill, PASSAGE, RULES, START, type Set } from './bill'
import { play, type State, type Ui } from './play'
import { meter, put } from './scene'

interface S extends State { set: Set }
const usd = (x: number) => `$${Math.round(x)}`, HALF = bill(START).total / 2, PARTS = { rules: 'the instructions', passages: 'the passages', answers: 'the answers' } as const

export const ui: Ui<S> = {
  h: 268,
  start: () => ({ set: START, say: '100,000 requests a day, $500. Each one sends 3,000 tokens and gets 400 back. Where would you start?' }),
  dials: ({ set }) => [
    { id: 'passages', label: 'Passages in the prompt', min: 1, max: 8, step: 1, value: set.passages, text: String(set.passages) }, { id: 'out', label: 'Length of the answer', min: 100, max: 800, step: 50, value: set.out, text: `${set.out} tokens` },
    { id: 'stored', label: 'Answered from storage', min: 0, max: 50, step: 5, value: Math.round(set.stored * 100), text: `${Math.round(set.stored * 100)}%` },
  ],
  keys: ({ set }) => [{ id: 'c0', group: 'Start of the prompt', text: 'Read it every time', on: !set.cache }, { id: 'c1', group: 'Start of the prompt', text: 'Prompt caching', on: set.cache }],
  act: ({ set }, id, v) => {
    const n: Set = id === 'passages' ? { ...set, passages: v! } : id === 'out' ? { ...set, out: v! } : id === 'stored' ? { ...set, stored: v! / 100 } : { ...set, cache: id === 'c1' }, b = bill(n), was = bill(set).total, d = Math.round(was - b.total)
    const most = (['rules', 'passages', 'answers'] as const).reduce((a, k) => (b[k] > b[a] ? k : a))
    if (b.total <= HALF) return { set: n, say: '', won: `${usd(b.total)} a day, and the model is still the same. ${n.stored >= 0.5 ? 'But every second answer comes from storage now, and few products have questions that repeat so often.' : 'No single change did it. Sending less, answering shorter and not paying twice for the same text add up.'} Now let your tests tell you whether the answers are still good.` }
    return { set: n, say: `${d > 0 ? `That saves ${usd(d)} a day.` : d < 0 ? `That costs ${usd(-d)} a day more.` : 'Nothing changes.'}${n.passages === 1 && id === 'passages' ? ' But with a single passage, the right one is often missing.' : ''} Most of the money now goes on ${PARTS[most]}.` }
  },
  view: ({ set }) => {
    const b = bill(set), m = 260, live = Math.round((1 - set.stored) * 100)
    return put('t', 50, 28, `<b>${usd(b.total)}</b> a day${b.total <= HALF ? '' : `, goal ${usd(HALF)}`}`, 'note result')
      + meter('r', 50, 58, 91, b.rules / m, 'you', `Instructions, ${RULES.toLocaleString('en-US')} tokens`, usd(b.rules)) + meter('p', 50, 108, 91, b.passages / m, 'lock', `Passages, ${(set.passages * PASSAGE).toLocaleString('en-US')} tokens`, usd(b.passages)) + meter('a', 50, 158, 91, b.answers / m, 'srv', `Answer, ${set.out} tokens`, usd(b.answers))
      + put('l', 50, 236, set.stored ? `${live},000 requests reach the model, ${100 - live},000 don’t` : 'All 100,000 requests reach the model', 'note')
  },
}
export const mount = play(ui)
