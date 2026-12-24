/** A small Java heap. An object stays as long as something still points to it. */
export interface Heap { size: number; slots: ('live' | 'dead' | null)[]; /** How much was still in use after each clean-up. */ floor: number[]; requests: number; out: boolean }
export const PER = 4, KEPT = 2
export const fresh = (size = 24): Heap => ({ size, slots: Array(size).fill(null), floor: [], requests: 0, out: false })
export const used = (h: Heap) => h.slots.filter(Boolean).length
export const collect = (h: Heap): Heap => { const slots = h.slots.map((x) => (x === 'live' ? x : null)); return { ...h, slots, floor: [...h.floor, slots.filter(Boolean).length] } }
/** Every request makes four objects and drops them. With the leak, two of them stay in a list for good. */
export function request(h: Heap, leak: boolean): { heap: Heap; cleaned: boolean } {
  let heap = h, cleaned = false
  if (h.size - used(h) < PER) { heap = collect(h); cleaned = true }
  if (heap.size - used(heap) < PER) return { heap: { ...heap, out: true }, cleaned }
  const slots = [...heap.slots]
  for (let i = 0; i < PER; i++) slots[slots.indexOf(null)] = leak && i < KEPT ? 'live' : 'dead'
  return { heap: { ...heap, slots, requests: heap.requests + 1 }, cleaned }
}
