/** Two arrows with two numbers each, and two ways to compare them. */
export type V = [number, number]
export const len = ([x, y]: V) => Math.hypot(x, y)
export const dot = (a: V, b: V) => a[0] * b[0] + a[1] * b[1]
/** Only the direction counts. An arrow without a length has none. */
export const cosine = (a: V, b: V) => (len(a) && len(b) ? dot(a, b) / (len(a) * len(b)) : null)
/** How far apart the two tips are. */
export const gap = (a: V, b: V) => Math.hypot(a[0] - b[0], a[1] - b[1])
