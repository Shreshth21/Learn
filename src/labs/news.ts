/** Four ways to hear news, counted over one hour with news at even gaps. */
export type How = 'poll' | 'long' | 'sse'
/** How long the server keeps a long poll open before it answers “nothing yet”. In seconds. */
export const HOLD = 60
export function hour(how: How, every: number, news: number): { requests: number; late: number } {
  if (how === 'poll') return { requests: Math.round(3600 / every), late: every }
  // One question per piece of news, and another one each time the hold runs out in between.
  if (how === 'long') return { requests: news * Math.ceil(3600 / news / HOLD), late: 0 }
  return { requests: 1, late: 0 }
}
export const good = (h: { requests: number; late: number }) => h.late <= 1 && h.requests < 100
