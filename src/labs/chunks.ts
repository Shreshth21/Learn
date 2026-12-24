/** A short leave policy, cut into pieces, and a search that compares words. */
export const DOC = ['Everyone gets 28 days of leave a year.', 'Ask your manager two weeks before.', 'You can carry over leave you didn’t use.', 'It’s 10 days at most, until the end of March.', 'If you’re ill, call before nine.', 'From day four, we need a doctor’s note.']
export const ASK = 'How many days of leave can I carry over?'
/** The fact that answers the question, and the sentence that says what it's about. */
export const FACT = 3, TOPIC = 2
const SKIP = new Set('how many of can i you it’s at the a we if from your us'.split(' '))
export const words = (t: string) => { const m = new Map<string, number>(); for (const w of t.toLowerCase().replace(/[.,?]/g, '').split(' ')) if (!SKIP.has(w)) m.set(w, (m.get(w) ?? 0) + 1); return m }
/** The same cosine as in the embeddings lesson, with one number per word. */
export function score(q: string, t: string) {
  const a = words(q), b = words(t), n = (m: Map<string, number>) => Math.sqrt([...m.values()].reduce((s, x) => s + x * x, 0))
  let d = 0; for (const [w, x] of a) d += x * (b.get(w) ?? 0)
  return d / (n(a) * n(b))
}
/** Pieces as lists of sentence numbers. With overlap, each one also takes the first sentence of the next. */
export const cut = (size: number, overlap: boolean) => Array.from({ length: Math.ceil(DOC.length / size) }, (_, i) => DOC.map((_, n) => n).slice(i * size, (i + 1) * size + (overlap ? 1 : 0)))
export function search(size: number, overlap: boolean) {
  const pieces = cut(size, overlap), scores = pieces.map((p) => score(ASK, p.map((n) => DOC[n]).join(' '))), best = scores.indexOf(Math.max(...scores)), got = pieces[best]!
  return { pieces, scores, best, answered: got.includes(FACT) && got.includes(TOPIC), topic: got.includes(TOPIC), wrong: got.includes(0) && !got.includes(FACT) }
}
