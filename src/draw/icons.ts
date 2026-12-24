/** Small models for the diagrams. Each stands on a pad, about 58 by 50 pixels around (0, 0). Untoned parts take the colour of the group they're in. */
import { box, cyl, dot, g, line, onLeft, onTop, rect, at, U } from './iso.ts'

const Z = 0.28
const pad = box(-1.65, -1.65, 0, 3.3, 3.3, Z, 'pad')
/** A flat shape standing up, facing left, with some thickness. d is in units: right, down. */
const upright = (x: number, y: number, z: number, d: string, thick = 0.34) => [0, 0.25, 0.5, 0.75].map((k) => onLeft(x, y - thick * (1 - k), z, `<path class="fc" d="${d}"/>`)).join('') + onLeft(x, y, z, `<path class="fb" d="${d}"/><path d="${d}" fill="none" stroke="rgb(255 255 255 / 0.16)" stroke-width=".07"/>`)
/** A flat shape lying down, with some height. */
const lying = (x: number, y: number, z: number, d: string, high = 0.5) => [0, 0.2, 0.4, 0.6, 0.8].map((k) => onTop(x, y, z + high * k, `<path class="fc" d="${d}"/>`)).join('') + onTop(x, y, z + high, `<path class="fa" d="${d}"/>`)
const lines = (x: number, y: number, ws: number[], step = 0.36, h = 0.13) => ws.map((w, i) => rect(x, y + i * step, w, h, 'dark')).join('')
const gear = Array.from({ length: 32 }, (_, i) => { const a = (i / 32) * Math.PI * 2 - 0.1, r = i % 4 < 2 ? 1.32 : 1.02; return `${(Math.cos(a) * r).toFixed(2)} ${(Math.sin(a) * r).toFixed(2)}` }).join('L')
const [sx, sy] = at(0, 0, Z + 1.35)

const draw = {
  laptop: box(-1.25, -0.5, Z, 2.5, 1.7, 0.16) + onTop(-1.25, -0.5, Z + 0.16, rect(0.25, 0.25, 2, 0.75, 'dark', 0.08)) + box(-1.25, -0.72, Z, 2.5, 0.2, 1.95) + onLeft(-1.25, -0.52, Z + 1.95, rect(0.16, 0.18, 2.18, 1.5, 'dark', 0.08) + rect(0.42, 0.5, 1, 0.16, 'fa') + rect(0.42, 0.82, 1.5, 0.12, 'ln2')),
  phone: box(-0.75, -0.2, Z, 1.5, 0.26, 2.75) + onLeft(-0.75, 0.06, Z + 2.75, rect(0.12, 0.16, 1.26, 2.4, 'dark', 0.14) + rect(0.32, 1.95, 0.86, 0.34, 'fa', 0.08) + rect(0.32, 0.5, 0.8, 0.13, 'ln2') + rect(0.32, 0.8, 0.6, 0.13, 'ln2')),
  book: box(-1.2, -1, Z, 2.4, 1.9, 0.12) + box(-1.1, -0.95, Z + 0.12, 2.2, 1.75, 0.5, 'n') + box(-1.2, -1, Z + 0.62, 2.4, 1.9, 0.12) + onTop(-1.2, -1, Z + 0.74, rect(0.5, 0.45, 1.4, 0.2, 'dark') + rect(0.5, 0.85, 0.9, 0.14, 'dark')),
  server: box(-1, -1, Z, 2, 2, 2.35) + onLeft(-1, 1, Z + 2.35, [0.22, 0.9, 1.58].map((v) => rect(0.2, v, 1.6, 0.48, 'dark', 0.06) + dot(0.46, v + 0.24, 0.1, 'fa') + rect(0.8, v + 0.18, 0.75, 0.12, 'ln2')).join('')),
  router: box(-1.3, -0.9, Z, 2.6, 1.8, 0.75) + onLeft(-1.3, 0.9, Z + 0.75, dot(0.4, 0.38, 0.11, 'dark') + dot(0.75, 0.38, 0.11, 'dark') + rect(1.2, 0.24, 1, 0.26, 'dark')) + `<path d="M${at(-0.9, -0.5, Z + 0.75).join(' ')}V${at(-0.9, -0.5, Z + 2.5)[1]}M${at(0.9, -0.5, Z + 0.75).join(' ')}V${at(0.9, -0.5, Z + 2.5)[1]}" fill="none" stroke="#9b9da2" stroke-width="2.4" stroke-linecap="round"/>`,
  shield: upright(-1.05, 0.15, Z + 2.6, 'M1.05 0L2.1 .38V1.3C2.1 1.95 1.65 2.35 1.05 2.6 .45 2.35 0 1.95 0 1.3V.38z') + onLeft(-1.05, 0.15, Z + 2.6, '<path class="lin" stroke-width=".22" d="M.6 1.3l.33.35.6-.7"/>'),
  cloud: cyl(-0.7, 0.35, Z, 0.68, 0.95) + cyl(0.45, -0.55, Z, 0.85, 1.7) + cyl(0.6, 0.6, Z, 0.68, 0.8),
  split: box(-1.2, -1.2, Z, 2.4, 2.4, 0.75) + onTop(-1.2, -1.2, Z + 0.75, '<path class="lin" stroke-width=".2" d="M.35 1.2h.7M1.05 1.2L1.95 .5M1.05 1.2h.95M1.05 1.2L1.95 1.9"/>'),
  db: cyl(0, 0, Z, 1.15, 0.68) + cyl(0, 0, Z + 0.78, 1.15, 0.68) + cyl(0, 0, Z + 1.56, 1.15, 0.68),
  box: box(-1, -1, Z, 2, 2, 1.75) + onTop(-1, -1, Z + 1.75, rect(0.82, 0, 0.36, 2, 'dark')) + onLeft(-1, 1, Z + 1.75, rect(0.82, 0, 0.36, 0.55, 'dark')),
  door: box(-1.1, -0.25, Z, 2.2, 0.35, 2.6, 'n') + onLeft(-1.1, 0.1, Z + 2.6, rect(0.4, 0.35, 1.4, 2.25, 'dark')) + box(-0.72, 0.1, Z, 0.14, 1.15, 2.2),
  cpu: onTop(-1.1, -1.1, Z + 0.02, [0.25, 0.8, 1.35, 1.8].map((p) => rect(p, -0.32, 0.16, 0.32, 'ln') + rect(p, 2.2, 0.16, 0.32, 'ln') + rect(-0.32, p, 0.32, 0.16, 'ln') + rect(2.2, p, 0.32, 0.16, 'ln')).join('')) + box(-1.1, -1.1, Z, 2.2, 2.2, 0.45, 'n') + box(-0.65, -0.65, Z + 0.45, 1.3, 1.3, 0.32),
  ram: box(-1.35, 0.35, Z, 2.7, 0.24, 1.6) + box(-1.35, -0.55, Z, 2.7, 0.24, 1.6) + onLeft(-1.35, 0.59, Z + 1.6, [0.2, 0.84, 1.48, 2.1].map((x) => rect(x, 0.3, 0.42, 0.72, 'dark', 0.05)).join('')) ,
  disk: box(-1.3, -1.3, Z, 2.6, 2.6, 0.5) + onTop(0, 0, Z + 0.5, dot(0, 0, 1.02, 'dark') + dot(0, 0, 0.72, 'ln3') + dot(0, 0, 0.26, 'fa') + '<path d="M1 1L.35 .3" stroke="#9b9da2" stroke-width=".16" stroke-linecap="round"/>'),
  file: upright(-0.85, 0.1, Z + 2.55, 'M0 0H1.2L1.75 .55V2.55H0z', 0.2) + onLeft(-0.85, 0.1, Z + 2.55, lines(0.3, 0.95, [1.1, 1.1, 0.7]) + '<path class="fa" d="M1.200 0V.550H1.750z"/>'),
  thread: cyl(0, 0, Z, 0.72, 1.6) + cyl(0, 0, Z + 1.6, 0.46, 0.6),
  lock: `<path class="ringd" stroke-width="4.6" d="M${sx - 8} ${sy + 1}v-6a8 8 0 0 1 16 0v11"/>` + box(-1.05, -0.4, Z, 2.1, 0.85, 1.5) + onLeft(-1.05, 0.45, Z + 1.5, dot(1.05, 0.62, 0.2, 'dark') + rect(0.97, 0.7, 0.16, 0.42, 'dark')),
  clock: upright(-1.2, 0.2, Z + 2.5, 'M1.2 0A1.2 1.2 0 1 1 1.19 0z') + onLeft(-1.2, 0.2, Z + 2.5, dot(1.2, 1.2, 0.93, 'dark') + '<path class="ring" stroke-width=".17" d="M1.2 .6V1.2l.45.3"/>'),
  brain: [0, 1, 2, 3].map((i) => box(-1.1, -1.1, Z + 0.1 + i * 0.62, 2.2, 2.2, 0.26)).join('') + onTop(-1.1, -1.1, Z + 2.22, [0.45, 1.1, 1.75].flatMap((x) => [0.45, 1.1, 1.75].map((y) => dot(x, y, 0.15, 'dark'))).join('')),
  search: `<g transform="translate(0 -2)">` + onTop(0, 0, Z, '<circle cx="-.3" cy="-.3" r=".92" class="ringd" stroke-width=".42"/><path d="M.4 .4L1.3 1.3" class="ringd" stroke-width=".5"/>') + onTop(0, 0, Z + 0.4, '<circle cx="-.3" cy="-.3" r=".92" class="ring" stroke-width=".42"/><path d="M.4 .4L1.3 1.3" class="ring" stroke-width=".5"/>') + '</g>',
  tool: lying(0, 0, Z, `M${gear}z`, 0.7) + onTop(0, 0, Z + 0.7, dot(0, 0, 0.42, 'dark')),
  chat: upright(-1.25, 0.2, Z + 2.55, 'M.25 0H2.25A.25 .25 0 0 1 2.5 .25V1.45A.25 .25 0 0 1 2.25 1.7H1.2L.55 2.35V1.7H.25A.25 .25 0 0 1 0 1.45V.25A.25 .25 0 0 1 .25 0z') + onLeft(-1.25, 0.2, Z + 2.55, lines(0.42, 0.45, [1.65, 1.1], 0.42, 0.17)),
  table: upright(-1.25, 0.1, Z + 2.3, 'M0 0H2.5V2.1H0z', 0.24) + onLeft(-1.25, 0.1, Z + 2.3, rect(0, 0, 2.5, 0.5, 'fa') + [0.62, 1.12, 1.62].map((v) => rect(0.18, v, 0.55, 0.32, 'dark') + rect(0.9, v, 1.4, 0.32, 'dark')).join('')),
  app: upright(-1.25, 0.1, Z + 2.3, 'M.15 0H2.35A.15 .15 0 0 1 2.5 .15V2.1H0V.15A.15 .15 0 0 1 .15 0z', 0.24) + onLeft(-1.25, 0.1, Z + 2.3, dot(0.28, 0.25, 0.1, 'dark') + dot(0.58, 0.25, 0.1, 'dark') + rect(0.18, 0.5, 2.14, 1.42, 'dark') + '<path d="M.5 .85l.35.3-.35.3" fill="none" class="ring" stroke-width=".15"/>' + rect(1.05, 1.32, 0.75, 0.13, 'ln2')),
}
export type Icon = keyof typeof draw
/** Shifted so the pad sits low and the model is centred on (0, 0). */
export const ICONS = Object.fromEntries(Object.entries(draw).map(([k, v]) => [k, `<g transform="translate(0 ${0.75 * U})">${pad}${v}</g>`])) as Record<Icon, string>
/** One small cube, for list markers. */
export const CUBE = box(-0.5, -0.5, -0.5, 1, 1, 1)
export { g, line }
