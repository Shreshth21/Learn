/** Six files of three packets each, sent in turns, and one packet that gets lost. */
export type V = '1' | '2' | '3'
export const FILES = 6, PARTS = 3
/** Packets are numbered in the order they're sent: file 0 to 5, then again. */
export const nth = (file: number, part: number) => part * FILES + file
export type Fate = 'in' | 'lost' | 'held'
/** What the browser can use before the lost packet is sent again. */
export function fate(v: V, lost: number, file: number, part: number): Fate {
  const n = nth(file, part), lf = lost % FILES, lp = Math.floor(lost / FILES)
  if (n === lost) return 'lost'
  // HTTP/2 puts all files on one TCP connection, and TCP hands nothing on until the gap is filled.
  if (v === '2') return n > lost ? 'held' : 'in'
  // HTTP/1.1 has one connection per file, HTTP/3 one stream per file. Only that file waits.
  return file === lf && part > lp ? 'held' : 'in'
}
export const stalled = (v: V, lost: number) => Array.from({ length: FILES }, (_, f) => f).filter((f) => Array.from({ length: PARTS }, (_, p) => fate(v, lost, f, p)).some((x) => x !== 'in'))
