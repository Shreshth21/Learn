/** A list of orders, newest first, cut into pages of three while it keeps changing. */
export type Way = 'offset' | 'cursor'
export interface World { way: Way; list: number[]; next: number; pages: number[][] }
export const SIZE = 3
export const fresh = (way: Way): World => ({ way, list: [107, 106, 105, 104, 103, 102, 101], next: 108, pages: [] })
export function load(w: World): World {
  const last = w.pages.at(-1)?.at(-1), from = w.way === 'offset' || last === undefined ? w.pages.length * SIZE : w.list.findIndex((x) => x < last)
  return { ...w, pages: [...w.pages, from < 0 ? [] : w.list.slice(from, from + SIZE)] }
}
export const arrive = (w: World): World => ({ ...w, list: [w.next, ...w.list], next: w.next + 1 })
export const drop = (w: World): World => ({ ...w, list: w.list.slice(1) })
export const repeats = (w: World) => { const all = w.pages.flat(); return all.filter((x, i) => all.indexOf(x) !== i) }
/** Orders that were there all along, between the ones the user saw, and never shown. */
export const gaps = (w: World) => { const all = w.pages.flat(), low = Math.min(...all), high = Math.max(...all); return w.list.filter((x) => x > low && x < high && !all.includes(x)) }
