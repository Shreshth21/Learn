/** A flight of steps, one per lesson, climbing to the right. Solid is ready, an outline is planned. Blue once you've done it. */
import { at, box, line } from './iso.ts'
export function steps(lessons: { id: string; live: boolean }[], wide = 2.6) {
  const w = 1.25, gap = 0.16, rise = 0.55, n = lessons.length
  const one = ({ id, live }: { id: string; live: boolean }, i: number) => {
    const h = 0.55 + i * rise, y = -i * w, d = w - gap
    if (live) return box(0, y, 0, wide, d, h, `stp" data-stud="${id}`)
    return `<g class="ghost">${line('', [[0, y + d, h], [0, y, h], [wide, y, h], [wide, y + d, h], [0, y + d, h], [0, y + d, h - rise]])}${line('', [[wide, y + d, h], [wide, y + d, 0], [wide, y, 0], [wide, y, h]])}</g>`
  }
  const h = 0.55 + (n - 1) * rise, left = at(0, w)[0], right = at(wide, -(n - 1) * w)[0], top = at(0, -(n - 1) * w, h)[1], bottom = at(wide, w)[1]
  return { box: [left - 3, top - 3, right - left + 6, bottom - top + 6].map(Math.round).join(' '), w: Math.round(right - left + 6), h: Math.round(bottom - top + 6), art: lessons.map(one).reverse().join('') }
}
