/** Choosing the next token: scores become chances (softmax), top-p cuts the unlikely end, and one is picked at random. The scores are the ones the lesson uses. */
export const TOKENS = ['sunny', 'cold', 'odd'] as const
export const SCORES = [2, 1, 0]

/** Chances for each score at a temperature. They add up to 1. */
export function chances(scores: number[], temperature: number): number[] {
  const top = Math.max(...scores), e = scores.map((s) => Math.exp((s - top) / temperature)), sum = e.reduce((a, b) => a + b, 0)
  return e.map((x) => x / sum)
}
/** Keep the likeliest tokens until together they reach p. The one that crosses the line stays. The rest become exactly 0, and what's left is stretched to 1. */
export function topP(chance: number[], p: number): number[] {
  const order = chance.map((_, i) => i).sort((a, b) => chance[b]! - chance[a]!), keep = new Set<number>()
  let sum = 0
  for (const i of order) { if (keep.size && sum >= p - 1e-12) break; keep.add(i); sum += chance[i]! }
  return chance.map((c, i) => (keep.has(i) ? c / sum : 0))
}
/** Which token a random number between 0 and 1 lands on. */
export function pick(chance: number[], random: number): number {
  let sum = 0
  for (let i = 0; i < chance.length; i++) { sum += chance[i]!; if (random < sum && chance[i]! > 0) return i }
  return chance.findLastIndex((c) => c > 0)
}
