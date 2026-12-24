/** Where the five models stand, once for wide screens and once for phones. Same world, two stagings. World units, see iso.ts. */
import type { IsleId } from './isles.ts'
type XY = [number, number]
export interface Staging { /** Canvas size in pixels. */ w: number; h: number; /** Pixels per unit. */ s: number; /** Where world (0, 0) lands. */ o: XY; at: Record<IsleId, XY>; /** Channels in the floor. The request runs along them in this order. */ runs: Record<'you' | 'os' | 'dbms' | 'ai', XY[]> }

export const WIDE: Staging = {
  w: 1324, h: 668, s: 15, o: [382, 398],
  at: { you: [-12.4, 6.6], networks: [0, 0], os: [6.6, -22], dbms: [31, -25], ai: [10.6, -45.4] },
  runs: {
    you: [[-4.4, 12.6], [-2, 12.6], [-2, 5.45], [0, 5.45]],
    os: [[16, 5.45], [18, 5.45], [18, -4], [14, -4], [14, -11]],
    dbms: [[19.1, -17], [31, -17]],
    ai: [[19.1, -17], [23.4, -17], [23.4, -30.5], [17, -30.5], [17, -35.2]],
  },
}
export const TALL: Staging = {
  w: 390, h: 712, s: 9.5, o: [163, 122],
  at: { you: [-12.6, -3.2], networks: [0, 0], os: [19.1, 24.3], dbms: [42.4, 28.2], ai: [41.4, 46.2] },
  runs: {
    you: [[-4.6, 3], [-2, 3], [-2, 5.45], [0, 5.45]],
    os: [[16, 5.45], [32.1, 5.45], [32.1, 28.9], [31.6, 28.9]],
    dbms: [[31.6, 32.5], [42.4, 32.5]],
    ai: [[31.6, 32.5], [37, 32.5], [37, 50], [41.4, 50]],
  },
}
/** World to canvas. */
export const spot = (st: Staging, [x, y]: XY): XY => [Math.round((st.o[0] + (x - y) * 0.866 * st.s) * 10) / 10, Math.round((st.o[1] + (x + y) * 0.5 * st.s) * 10) / 10]
export const route = (st: Staging, pts: XY[]) => 'M' + pts.map((p) => spot(st, p).join(' ')).join('L')
