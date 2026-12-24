/** One row, its versions, and a reader with a snapshot. */
export type Level = 'rc' | 'rr'
export interface Version { value: number; /** 0 was there before. A number is the moment it was committed. null: not yet. */ at: number | null }
export interface World { level: Level; clock: number; versions: Version[]; writer: 0 | 1 | 2; /** The moment the reader's photo was taken. */ photo: number | null; reads: { value: number; late: boolean }[] }
export const fresh = (level: Level): World => ({ level, clock: 1, versions: [{ value: 100, at: 0 }], writer: 0, photo: null, reads: [] })
export const update = (w: World): World => ({ ...w, clock: w.clock + 1, writer: 1, versions: [...w.versions, { value: 50, at: null }] })
export const commit = (w: World): World => ({ ...w, clock: w.clock + 1, writer: 2, versions: w.versions.map((v) => (v.at === null ? { ...v, at: w.clock } : v)) })
/** The newest version that was committed before the photo. */
export const visible = (v: Version[], photo: number) => [...v].reverse().find((x) => x.at !== null && x.at < photo)!
/** Read committed takes a new photo for every query. Repeatable read keeps the one from its first query. */
export function read(w: World): World {
  const photo = w.level === 'rr' && w.photo !== null ? w.photo : w.clock, v = visible(w.versions, photo)
  return { ...w, clock: w.clock + 1, photo, reads: [...w.reads, { value: v.value, late: w.writer === 2 && v.value === 100 }] }
}
