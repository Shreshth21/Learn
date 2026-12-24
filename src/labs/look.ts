/** Attention with arrows: how well does a question match each key, turned into shares of 100%. */
export interface Key { word: string; angle: number }
export const KEYS: Key[] = [{ word: 'animal', angle: 65 }, { word: 'tired', angle: 280 }, { word: 'cross', angle: 205 }, { word: 'street', angle: 145 }, { word: 'so', angle: 330 }]
export const RIGHT = 0
const rad = (d: number) => (d * Math.PI) / 180
/** The dot product of two arrows. The keys all have length 1. */
export const match = (angle: number, length: number, k: Key) => length * Math.cos(rad(angle - k.angle))
/** The same formula that turns scores into chances for the next word. */
export function shares(angle: number, length: number): number[] {
  const e = KEYS.map((k) => Math.exp(match(angle, length, k))), all = e.reduce((a, b) => a + b, 0)
  return e.map((x) => x / all)
}
