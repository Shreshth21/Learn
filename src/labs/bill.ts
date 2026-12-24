/** The daily bill of the example in the lesson: $1 per million tokens in, $5 out, 100,000 requests. */
export const IN = 1, OUT = 5, REQUESTS = 100_000, RULES = 1000, PASSAGE = 400, CACHED = 0.1
export interface Set { passages: number; out: number; /** The unchanging start of the prompt is cached. */ cache: boolean; /** Share of questions answered from storage. */ stored: number }
export const START: Set = { passages: 5, out: 400, cache: false, stored: 0 }
/** Dollars a day for each part. */
export function bill(s: Set) {
  const n = (REQUESTS * (1 - s.stored)) / 1_000_000
  const rules = n * RULES * IN * (s.cache ? CACHED : 1), passages = n * s.passages * PASSAGE * IN, answers = n * s.out * OUT
  return { rules, passages, answers, total: rules + passages + answers }
}
