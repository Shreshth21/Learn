/** Which addresses share a network. Only the last number counts here, so the prefix runs from 24 to 30. */
export const size = (prefix: number) => 2 ** (32 - prefix)
export const base = (n: number, prefix: number) => n - (n % size(prefix))
export const together = (a: number, b: number, prefix: number) => base(a, prefix) === base(b, prefix)
export const bits = (n: number) => n.toString(2).padStart(8, '0')
/** The longest prefix, so the smallest network, that still holds both. */
export const smallest = (a: number, b: number) => { let p = 30; while (!together(a, b, p)) p--; return p }
