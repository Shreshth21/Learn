/**
 * A real B+ tree, with only 3 entries to a page so that it fits on the screen. A real page holds hundreds.
 * Inner pages hold signposts: up to and including the signpost goes left, above it goes right. All entries are in the leaves.
 * A full page splits in two and sends a signpost up. Deleting isn't modelled.
 */
export const ROOM = 3
/** The lab stops here: more doesn't fit on a phone, and a fourth level needs more than this. */
export const MOST = 20
export interface Page { id: number; keys: number[]; /** Only inner pages have these. */ kids?: Page[] }
export interface Split { id: number; right: number; up: number; leaf: boolean }
export interface Tree { root: Page; ids: number }

export const empty = (): Tree => ({ root: { id: 1, keys: [] }, ids: 1 })
export const levels = (p: Page): number => 1 + (p.kids ? levels(p.kids[0]!) : 0)
export const leaves = (p: Page): Page[] => (p.kids ? p.kids.flatMap(leaves) : [p])
export const size = (t: Tree) => leaves(t.root).reduce((n, l) => n + l.keys.length, 0)
const way = (p: Page, k: number) => { const i = p.keys.findIndex((s) => k <= s); return i < 0 ? p.keys.length : i }

/** The pages read on the way to a key, from the root to a leaf. */
export function find(t: Tree, k: number): { path: Page[]; found: boolean } {
  const path = [t.root]
  while (path.at(-1)!.kids) path.push(path.at(-1)!.kids![way(path.at(-1)!, k)]!)
  return { path, found: path.at(-1)!.keys.includes(k) }
}

/** Adds a key. Returns the pages that split, from the leaf upwards. The tree is changed in place. */
export function insert(t: Tree, k: number): { path: Page[]; splits: Split[]; taller: boolean; added: boolean } {
  const { path, found } = find(t, k), splits: Split[] = []
  if (found) return { path, splits, taller: false, added: false }
  const leaf = path.at(-1)!
  leaf.keys = [...leaf.keys, k].sort((a, b) => a - b)
  let taller = false
  for (let i = path.length - 1; i >= 0 && path[i]!.keys.length > ROOM; i--) {
    const p = path[i]!, half = Math.ceil(p.keys.length / 2)
    const right: Page = { id: ++t.ids, keys: p.keys.slice(half) }
    let up: number
    if (p.kids) { up = p.keys[half - 1]!; right.kids = p.kids.slice(half); p.kids = p.kids.slice(0, half); p.keys = p.keys.slice(0, half - 1) }
    else { p.keys = p.keys.slice(0, half); up = p.keys.at(-1)! }
    splits.push({ id: p.id, right: right.id, up, leaf: !p.kids })
    const parent = path[i - 1]
    if (parent) { const at = parent.kids!.indexOf(p); parent.keys.splice(at, 0, up); parent.kids!.splice(at + 1, 0, right) }
    else { t.root = { id: ++t.ids, keys: [up], kids: [p, right] }; taller = true }
  }
  return { path, splits, taller, added: true }
}

/** The tree the lab begins with: two levels, a full root, and exactly one full leaf. */
export const first = (): Tree => ({
  ids: 5,
  root: { id: 5, keys: [12, 30, 47], kids: [{ id: 1, keys: [5, 12] }, { id: 2, keys: [18, 30] }, { id: 3, keys: [42, 47] }, { id: 4, keys: [60, 71, 88] }] },
})
/** Pages read when there is no index: the whole table, with as many rows to a page as a leaf has entries. */
export const scan = (rows: number) => Math.ceil(rows / ROOM)

/** Throws if anything about the tree is wrong. For the tests. */
export function verify(t: Tree) {
  const depth = levels(t.root)
  const walk = (p: Page, lo: number, hi: number, d: number) => {
    if (p.keys.length > ROOM || (p !== t.root && !p.keys.length)) throw new Error(`page ${p.id} has ${p.keys.length} keys`)
    p.keys.forEach((k, i) => { if (k <= lo || k > hi || (i && k <= p.keys[i - 1]!)) throw new Error(`key ${k} is out of place`) })
    if (!p.kids) { if (d !== depth) throw new Error('leaves at different depths'); return }
    if (p.kids.length !== p.keys.length + 1) throw new Error('signposts and children don’t match')
    p.kids.forEach((c, i) => walk(c, p.keys[i - 1] ?? lo, p.keys[i] ?? hi, d + 1))
  }
  walk(t.root, -Infinity, Infinity, 1)
}
