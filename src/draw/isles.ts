/** The five parts of the big picture. Each one is a small model standing on a base with one stud per lesson. */
import { box, cyl, dot, g, line, onLeft, onRight, onTop, poly, rect, word } from './iso.ts'

export type IsleId = 'you' | 'networks' | 'os' | 'dbms' | 'ai'
interface Isle { /** Size of the base. */ w: number; d: number; /** Room above the base, in units. */ top: number; art: string }

const B = 0.7 // height of a base
/** The base, with studs along its front left edge. A stud lights up when its lesson is done. */
export const base = (w: number, d: number, lessons: string[], course: string) => {
  const gap = (w - 1.2) / Math.max(lessons.length, 1), s = Math.min(0.62, gap * 0.66)
  return box(0, 0, 0, w, d, B, 'floor') + lessons.map((id, i) => box(0.6 + i * gap + (gap - s) / 2, d - 0.45 - s, B, s, s, 0.22, `stud" data-stud="${course}/${id}`)).join('')
}

/** Small upright peg: a thread. */
const peg = (x: number, y: number, z: number, cls: string) => g(cls, cyl(x, y, z, 0.34, 0.8), cyl(x, y, z + 0.8, 0.22, 0.3))

const you = () => {
  const screen = rect(0.25, 0.3, 3.1, 6.2, 'dark', 0.35)
    + rect(0.65, 1, 1.5, 0.3, 'ln') + rect(0.65, 1.6, 2.3, 0.22, 'ln2') + rect(0.65, 2.05, 1.9, 0.22, 'ln2')
    + rect(0.65, 2.75, 2.3, 1.5, 'pane', 0.15) + dot(1.3, 3.35, 0.28, 'ln2') + `<path class="ln2" d="M.75 4.15l.8-.7.5.4.5-.6.4.9z"/>`
    + g('tapkey', rect(0.65, 4.9, 2.3, 0.95, 'lit', 0.25) + `<path class="ink" d="M1.45 5.38h.7m-.3-.26l.3.26-.3.26"/>`)
  return box(0, 0, 0, 8, 7, B, 'floor')
    + box(1.1, 1.2, B, 3.4, 1.5, 0.22)
    // phone on a little stand
    + box(1, 2.6, B, 3.6, 0.42, 6.8, 'light') + onLeft(1, 3.02, B + 6.8, screen)
    // mug
    + cyl(6.1, 2.2, B, 0.95, 1.7, 'warm') + dotEl(6.1, 2.2, B + 1.7, 0.72)
    + `<path class="hand" d="M${hx(7.02, 2.0)} ${hy(7.02, 2.0, B + 1.35)}c9 -3 10 9 -1 9"/>`
    + `<path class="steam" d="M${hx(6, 2.1)} ${hy(6, 2.1, B + 2.4)}c-4 -5 4 -8 0 -14"/>`
    // notebook and pen
    + box(4.6, 4.2, B, 2.7, 1.9, 0.18, 'light') + onTop(4.6, 4.2, B + 0.18, rect(0.35, 0.4, 1.7, 0.12, 'ln2') + rect(0.35, 0.8, 1.3, 0.12, 'ln2') + rect(0.35, 1.2, 1.6, 0.12, 'ln2'))
}
const hx = (x: number, y: number) => Math.round((x - y) * 8.66 * 10) / 10
const hy = (x: number, y: number, z: number) => Math.round(((x + y) * 5 - z * 10) * 10) / 10
const dotEl = (x: number, y: number, z: number, rad: number) => `<ellipse class="dark" cx="${hx(x, y)}" cy="${hy(x, y, z)}" rx="${rad * 12.2}" ry="${rad * 7}"/>`

const networks = () => {
  const y = 4.6
  const sleepers = Array.from({ length: 14 }, (_, i) => rect(0.25 + i * 1.15, 0, 0.5, 1.7, 'ln3')).join('')
  const packet = (x: number, cls: string) => g(cls, box(x, y + 0.35, B + 0.2, 1, 1, 0.9, 'you'), onLeft(x, y + 1.35, B + 1.1, rect(0.22, 0.3, 0.56, 0.12, 'ink2') + rect(0.22, 0.52, 0.36, 0.12, 'ink2')))
  const mast = (x: number) => line('mast', [[x, 1.3, B + 1.1], [x, 1.3, B + 3.6]]) + `<circle class="led l1" cx="${hx(x, 1.3)}" cy="${hy(x, 1.3, B + 3.7)}" r="2.6"/>`
  return ''
    // the way through: a sunk track
    + onTop(0, y, B, rect(0, 0, 16, 1.7, 'dark') + sleepers)
    // address office (DNS)
    + box(0.9, 0.6, B, 2.7, 2.7, 3.1) + box(0.7, 0.4, B + 3.1, 3.1, 3.1, 0.35, 'dns')
    + onLeft(0.9, 3.3, B + 3.1, rect(0.4, 0.5, 1.9, 0.85, 'dark', 0.1) + word(1.35, 1.17, 0.7, 'DNS', 'it dnst') + rect(0.85, 1.75, 1, 1.35, 'dark'))
    + onRight(3.6, 3.3, B + 3.1, [0.35, 1.1, 1.85].map((x) => [0.5, 1.2, 1.9].map((v) => rect(x, v, 0.48, 0.42, 'dark')).join('')).join(''))
    // router
    + mast(6.6) + mast(9.6)
    + box(6, 1, B, 4.2, 2.6, 1.1, 'light') + onLeft(6, 3.6, B + 1.1, [0.4, 0.9, 1.4].map((x, i) => dot(x, 0.55, 0.15, `led l${i}`)).join('') + rect(2.1, 0.34, 0.5, 0.42, 'dark') + rect(2.75, 0.34, 0.5, 0.42, 'dark') + rect(3.4, 0.34, 0.5, 0.42, 'dark'))
    // packets, then the encryption gate they pass through
    + packet(0.9, 'pk p1') + packet(4.7, 'pk p2') + packet(8.5, 'pk p3')
    + box(13.2, y - 0.8, B, 1, 0.8, 3.1, 'lock') + box(13.2, y - 0.8, B + 3.1, 1, 3.3, 0.75, 'lock') + box(13.2, y + 1.7, B, 1, 0.8, 3.1, 'lock')
    + onLeft(13.2, y + 2.5, B + 2.6, `<path class="shk" d="M.3 .72v-.22a.2.2 0 0 1 .4 0v.22"/>` + rect(0.18, 0.7, 0.64, 0.5, 'ink', 0.06))
}

const os = () => {
  const W = 12.5, D = 11, H = 8.4, z = B
  const fan = onRight(0.5, 7.6, z + 7.4, dot(1.9, 1.9, 1.75, 'dark') + `<g class="fan"><circle cx="1.9" cy="1.9" r="1.6" fill="none"/>${[0, 72, 144, 216, 288].map((a) => `<path class="blade" transform="rotate(${a} 1.9 1.9)" d="M1.9 1.9C1.4 1.2 1.6.5 2.3.45 2.7.9 2.5 1.5 1.9 1.9z"/>`).join('')}</g>` + dot(1.9, 1.9, 0.3, 'ln'))
  const core = (x: number, y: number, i: number) => g(`core c${i}`, box(x, y, z + 0.75, 1.75, 1.75, 0.35, 'light'), onTop(x, y, z + 1.1, rect(0.4, 0.4, 0.95, 0.95, 'dark', 0.1)))
  const pins = [0.5, 1.2, 1.9, 2.6, 3.3, 4].map((p) => rect(p, -0.45, 0.25, 0.45, 'ln') + rect(p, 4.9, 0.25, 0.45, 'ln') + rect(-0.45, p, 0.45, 0.25, 'ln') + rect(4.9, p, 0.45, 0.25, 'ln')).join('')
  const ram = (y: number) => box(1.6 + y, 0.9, z, 0.32, 3.1, 2.4, 'srv') + onRight(1.92 + y, 4, z + 2.4, [0.3, 1.2, 2.1].map((v) => rect(v, 0.5, 0.65, 1.1, 'dark', 0.08)).join(''))
  return ''
    // two walls; the front is cut away
    + poly('wallL', [[0, 0, z], [0, D - 1.6, z], [0, D - 1.6, z + H], [0, 0, z + H]]) + poly('wallR', [[0, 0, z], [W, 0, z], [W, 0, z + H], [0, 0, z + H]])
    + poly('ia', [[0, 0, z + H], [0, D - 1.6, z + H], [0.5, D - 1.6, z + H], [0.5, 0.5, z + H], [W, 0.5, z + H], [W, 0, z + H]])
    + poly('ib', [[0, D - 1.6, z], [0.5, D - 1.6, z], [0.5, D - 1.6, z + H], [0, D - 1.6, z + H]]) + poly('ic', [[W, 0.5, z], [W, 0, z], [W, 0, z + H], [W, 0.5, z + H]])
    + fan
    // rack slots on the back wall
    + onLeft(5.6, 0.5, z + 7.5, [0, 1.15, 2.3].map((v, i) => rect(0, v, 6, 0.85, 'dark', 0.12) + dot(0.5, v + 0.42, 0.14, `led l${i}`) + rect(1, v + 0.34, 1.4, 0.16, 'ln2') + rect(4.2, v + 0.22, 1.4, 0.4, 'ln3')).join(''))
    // memory
    + ram(0) + ram(1.1) + ram(2.2) + ram(3.3)
    // the CPU with four cores
    + onTop(6.6, 3.1, z + 0.02, pins) + box(6.6, 3.1, z, 4.9, 4.9, 0.75) + core(7.05, 3.55, 0) + core(9.25, 3.55, 1) + core(7.05, 5.75, 2) + core(9.25, 5.75, 3)
    + peg(7.92, 4.42, z + 1.1, 'th t0 you') + peg(10.12, 6.62, z + 1.1, 'th t1 you')
    // the kernel: a counter everyone has to come to
    + box(1.3, 6.1, z, 3.9, 1.1, 1.5, 'dns') + box(1.1, 5.95, z + 1.5, 4.3, 1.4, 0.25, 'dns') + onLeft(1.3, 7.2, z + 1.5, word(1.95, 1, 0.78, 'kernel', 'it inkt'))
    + peg(1.9, 8.6, z, 'th q0 you') + peg(3.1, 8.6, z, 'th q1 you') + peg(4.3, 8.6, z, 'th q2 you')
}

const dbms = () => {
  const z = B, X = 0.9, Y = 0.8, w = 7.2, d = 2.9, h = 6.6
  const cell = (c: number, v: number) => rect(0.25 + c * 1.72, 0.3 + v * 1.55, 1.5, 1.32, 'drawer', 0.06) + rect(0.7 + c * 1.72, 0.55 + v * 1.55, 0.6, 0.3, 'ln2') + rect(0.78 + c * 1.72, 1.1 + v * 1.55, 0.44, 0.16, 'ln')
  const cells = [0, 1, 2, 3].flatMap((c) => [0, 1, 2, 3].map((v) => (c === 2 && v === 2 ? rect(0.25 + c * 1.72, 0.3 + v * 1.55, 1.5, 1.32, 'dark') : cell(c, v)))).join('')
  const dx = X + 0.25 + 2 * 1.72, dz = z + h - 0.3 - 2 * 1.55 - 1.32
  const pages = [0.35, 0.7, 1.05, 1.4, 1.75].map((v, i) => box(dx + 0.15, Y + d + v, dz + 0.2, 1.2, 0.12, i === 2 ? 1.75 : 1.2, i === 2 ? 'srv hit' : 'srv')).join('')
  const drawer = g('slide', box(dx, Y + d, dz, 1.5, 0.12, 0.9), poly('dark', [[dx, Y + d, dz + 0.9], [dx + 1.5, Y + d, dz + 0.9], [dx + 1.5, Y + d + 2.2, dz + 0.9], [dx, Y + d + 2.2, dz + 0.9]]), pages, box(dx, Y + d + 2.1, dz, 1.5, 0.14, 1.32), onLeft(dx, Y + d + 2.24, dz + 1.32, rect(0.45, 0.25, 0.6, 0.3, 'ln2') + rect(0.53, 0.8, 0.44, 0.16, 'ln')), poly('ic', [[dx + 1.5, Y + d, dz], [dx + 1.5, Y + d + 2.2, dz], [dx + 1.5, Y + d + 2.2, dz + 0.95], [dx + 1.5, Y + d, dz + 0.95]]))
  const rung = [0.6, 1.5, 2.4, 3.3, 4.2, 5.1].map((v) => line('ladder', [[1.35, Y + d + 1.9 - v * 0.31, z + v], [2.35, Y + d + 1.9 - v * 0.31, z + v]])).join('')
  return ''
    // the card cabinet
    + box(X, Y, z, w, d, h) + box(X - 0.2, Y - 0.2, z + h, w + 0.4, d + 0.4, 0.35, 'light') + onLeft(X, Y + d, z + h, cells)
    // a few boxes on top
    + box(1.6, 1.4, z + h + 0.35, 1.8, 1.5, 1) + box(3.9, 1.6, z + h + 0.35, 1.3, 1.2, 0.7, 'light')
    // the librarian's ladder
    + g('dns', line('ladder', [[1.35, Y + d + 1.9, z], [1.35, Y + d + 0.05, z + 6]]), line('ladder', [[2.35, Y + d + 1.9, z], [2.35, Y + d + 0.05, z + 6]]), rung)
    + drawer
    // tables on disk
    + [0, 1.15, 2.3].map((v) => cyl(10.2, 3, z + v, 1.55, 0.95, 'srv')).join('')
    // the log
    + box(8.6, 6, z, 2.8, 1.5, 0.5) + box(8.75, 6.12, z + 0.5, 2.5, 1.25, 0.42, 'lock') + onTop(8.75, 6.12, z + 0.92, rect(0.3, 0.3, 1.5, 0.13, 'ink2') + rect(0.3, 0.58, 1.9, 0.13, 'ink2') + rect(0.3, 0.86, 1.1, 0.13, 'ink2'))
}

const ai = () => {
  const z = B, n = 5, step = 1.36, lit = [[7, 13], [6, 12, 18], [8, 12, 17], [11, 12, 13], [12]]
  const grid = (i: number) => Array.from({ length: 25 }, (_, k) => dot(0.75 + (k % 5) * 0.98, 0.75 + Math.floor(k / 5) * 0.98, 0.22, lit[i]!.includes(k) ? 'w on' : 'w')).join('')
  // threads between the layers, along the two faces you can see
  const threads = Array.from({ length: n - 1 }, (_, i) => { const lo = z + 0.84 + i * step, hi = z + 0.5 + (i + 1) * step, e = 6.4, xs = [1.7, 2.7, 3.7, 4.7, 5.7]
    return g(`thr r${i}`, ...xs.flatMap((x, k) => [line('fibre', [[x, e, lo], [xs[(k + 1 + i) % 5]!, e, hi]]), line('fibre', [[e, x, lo], [e, xs[(k + 3 + i) % 5]!, hi]])])) })
  const plates = Array.from({ length: n }, (_, i) => g(`plate a${i}`, box(1, 1, z + 0.5 + i * step, 5.4, 5.4, 0.34, i === n - 1 ? 'light' : ''), onTop(1, 1, z + 0.84 + i * step, grid(i))) + (threads[i] ?? '')).join('')
  const tile = (x: number, w: number, t: string, cls: string) => g(cls, box(x, 7.7, z + 0.2, w, 1.1, 0.42, 'srv'), onTop(x, 7.7, z + 0.62, word(w / 2, 0.78, 0.7, t, 'it inkt')))
  return ''
    + box(1.6, 1.6, z, 4.2, 4.2, 0.5) + plates
    // your documents
    + [0, 0.24, 0.48, 0.72].map((v, i) => box(8.1 + (i % 2) * 0.12, 1.4 + (i % 3) * 0.1, z + v, 2, 2.6, 0.16, 'lock')).join('') + onTop(8.22, 1.4, z + 0.88, [0.4, 0.8, 1.2, 1.6].map((v, i) => rect(0.3, v, i % 2 ? 1 : 1.4, 0.14, 'ink2')).join(''))
    // the answer, one token at a time
    + onTop(0.8, 7.5, z, rect(0, 0, 9.6, 1.5, 'dark')) + tile(1, 1.6, 'The', 'tok k0') + tile(2.8, 2.7, 'weather', 'tok k1') + tile(5.7, 1.4, 'is', 'tok k2') + tile(7.3, 2.3, 'sunny', 'tok k3')
}

export const ISLES: Record<IsleId, Isle> = {
  you: { w: 8, d: 7, top: 8.4, art: you() },
  networks: { w: 16, d: 8, top: 5, art: networks() },
  os: { w: 12.5, d: 11, top: 9.3, art: os() },
  dbms: { w: 12.4, d: 8.9, top: 8.9, art: dbms() },
  ai: { w: 11, d: 10.2, top: 8, art: ai() },
}

/** The box around a drawing: [x, y, width, height] with the origin where the model's back corner stands. */
export const bounds = (id: IsleId): [number, number, number, number] => {
  const { w, d, top } = ISLES[id]
  const x = -d * 8.66 - 4, y = -(top + 0.6) * 10
  return [Math.round(x), Math.round(y), Math.round((w + d) * 8.66 + 8), Math.round((w + d) * 5 - y + 5)]
}
