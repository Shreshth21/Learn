/** Page replacement with a fixed number of frames. */
export type Method = 'fifo' | 'lru'
export interface Step { page: number; hit: boolean; out: number | null; /** What's in the frames, slot by slot. */ slots: (number | null)[]; faults: number }
export const REFS = [1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5]
export function replay(refs: number[], frames: number, method: Method): Step[] {
  const slots: (number | null)[] = Array(frames).fill(null)
  let order: number[] = [], faults = 0
  return refs.map((page) => {
    const hit = slots.includes(page)
    let out: number | null = null
    if (hit) { if (method === 'lru') order = [...order.filter((p) => p !== page), page] } else {
      faults++
      let at = slots.indexOf(null)
      if (at < 0) { out = order.shift()!; at = slots.indexOf(out) }
      slots[at] = page; order.push(page)
    }
    return { page, hit, out, slots: [...slots], faults }
  })
}
export const faults = (refs: number[], frames: number, method: Method) => replay(refs, frames, method).at(-1)!.faults
