/** A tiny language model: it has read four sentences and counts which word came next. */
export const READ = ['the capital of france is paris', 'the capital of france is paris', 'the capital of italy is rome', 'the capital of japan is tokyo'].map((s) => s.split(' '))
export const START = ['the', 'capital', 'of']
/** What came next after the last `back` words, how often, and its share. */
export function next(text: string[], back: number): { word: string; n: number; share: number }[] {
  const tail = text.slice(-back).join(' '), n = new Map<string, number>()
  for (const s of READ) for (let i = 1; i < s.length; i++) if (s.slice(Math.max(0, i - back), i).join(' ') === tail) n.set(s[i]!, (n.get(s[i]!) ?? 0) + 1)
  const all = [...n.values()].reduce((a, b) => a + b, 0)
  return [...n].map(([word, k]) => ({ word, n: k, share: k / all })).sort((a, b) => b.n - a.n)
}
export const done = (text: string[], back: number) => next(text, back).length === 0
/** Everything it has read is true, and nothing else it can write is. */
export const isTrue = (text: string[]) => READ.some((s) => s.join(' ') === text.join(' '))
