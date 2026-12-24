import { REFS, replay, type Method } from './frames'
import { play, type State, type Ui } from './play'
import { cube, note, table, type Cell } from './scene'

interface S extends State { n: 3 | 4; m: Method; at: number; got: Record<string, number>; quick: boolean }
const NAME = { fifo: 'FIFO', lru: 'LRU' }, id = (m: Method, n: number) => m + n
const again = (s: S, say: string): S => ({ ...s, at: 0, auto: undefined, won: undefined, after: undefined, quick: false, say })

const step = (s: S): S => {
  const at = s.at + 1, x = replay(REFS, s.n, s.m)[at - 1]!, base: S = { ...s, at, auto: undefined, won: undefined, after: undefined }
  if (at < REFS.length) return { ...base, auto: s.quick ? 420 : undefined, say: x.hit ? `Page ${x.page} is already in memory. A hit.` : x.out === null ? `Page ${x.page} isn’t in memory. A page fault, and there’s a free frame.` : `Page ${x.page} isn’t in memory. ${s.m === 'fifo' ? `Page ${x.out} has been here longest, so it goes` : `Page ${x.out} hasn’t been used for longest, so it goes`}.` }
  const got = { ...s.got, [id(s.m, s.n)]: x.faults }, n: S = { ...base, got, quick: false }, a = got.fifo3, b = got.fifo4, c = got.lru3, d = got.lru4
  if (s.m === 'fifo' && a && b) return { ...n, say: '', won: `9 faults with three frames, 10 with four. FIFO throws out whatever came first, even a page that’s used all the time, so an extra frame can shift everything the wrong way. It’s called Belady’s anomaly.`, after: ['lru', 'Can LRU do that too?'] }
  if (s.m === 'lru' && c && d) return { ...n, say: `LRU: ${c} faults with three frames, ${d} with four. With LRU, more memory never makes it worse: what fits in three frames is always part of what fits in four.` }
  return { ...n, say: `${x.faults} page faults with ${s.n} frames. Now do the same with ${s.n === 3 ? 'four' : 'three'}.` }
}

export const ui: Ui<S> = {
  h: 306,
  start: () => ({ n: 3, m: 'fifo', at: 0, got: {}, quick: false, say: 'A program wants these pages, from left to right. Memory has room for three.' }),
  keys: (s) => [
    { id: 'next', text: 'Next page', off: s.quick || s.at >= REFS.length }, { id: 'run', text: s.at >= REFS.length ? 'Run it again' : 'Run to the end', tone: 'quiet', off: s.quick },
    { id: 'f3', group: 'Frames', text: '3 frames', on: s.n === 3 }, { id: 'f4', group: 'Frames', text: '4 frames', on: s.n === 4 },
    { id: 'fifo', group: 'Method', text: 'FIFO', on: s.m === 'fifo' }, { id: 'lru', group: 'Method', text: 'LRU', on: s.m === 'lru' },
  ],
  act: (s, k) => {
    if (k === 'f3' || k === 'f4') return again({ ...s, n: k === 'f3' ? 3 : 4 }, k === 'f3' ? 'Three frames.' : 'Four frames, a third more memory. That must help. Or does it?')
    if (k === 'fifo') return again({ ...s, m: 'fifo' }, 'FIFO: the page that came in first is the first to go.')
    if (k === 'lru') return again({ ...s, m: 'lru' }, 'LRU: the page that hasn’t been used for longest goes. Try three and four frames.')
    if (k === 'run') return step(s.at >= REFS.length ? { ...again(s, ''), quick: true } : { ...s, quick: true })
    return step(s)
  },
  view: (s) => {
    const x = s.at ? replay(REFS, s.n, s.m)[s.at - 1]! : null, slots = x?.slots ?? Array<null>(s.n).fill(null), done = replay(REFS, s.n, s.m)
    const cell = (m: Method, n: number): Cell => (s.got[id(m, n)] ? [`${s.got[id(m, n)]} faults`, m === 'fifo' && n === 4 && s.got.fifo3 ? 'bad' : 'srv'] : '–')
    return note('w', 50, 16, 'Pages the program asks for')
      + REFS.map((p, i) => cube(`r${i}`, 6.5 + i * 7.9, 48, p, i < s.at ? (done[i]!.hit ? 'srv' : 'bad') : 'you', `s${i < s.at - 1 ? ' past' : ''}`)).join('')
      + slots.map((_, i) => note(`fl${i}`, 50 + (i - (s.n - 1) / 2) * 17, 90, `Frame ${i + 1}`)).join('')
      + slots.map((p, i) => cube(`f${i}`, 50 + (i - (s.n - 1) / 2) * 17, 130, p ?? '', p === null ? 'mid' : x && p === x.page ? (x.hit ? 'srv' : 'bad') : 'you', p === null ? 'ghost' : '')).join('')
      + note('c', 50, 174, x ? `${x.faults} page ${x.faults === 1 ? 'fault' : 'faults'} so far` : 'No page faults yet', 'strong')
      + table('t', 50, 196, 90, '', ['', '3 frames', '4 frames'], [[NAME.fifo, cell('fifo', 3), cell('fifo', 4)], [NAME.lru, cell('lru', 3), cell('lru', 4)]])
  },
}
export const mount = play(ui)
