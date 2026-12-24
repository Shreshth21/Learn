/** A program saves a file. Where is it when the power goes? */
export interface World { sync: boolean; pc: number; app: boolean; cache: boolean; disk: boolean; said: boolean; dead: boolean }
export const steps = (sync: boolean) => (sync ? ['write()', 'fsync()', 'say “Saved”'] : ['write()', 'say “Saved”'])
export const fresh = (sync: boolean): World => ({ sync, pc: 0, app: true, cache: false, disk: false, said: false, dead: false })
export function step(w: World): World {
  const op = steps(w.sync)[w.pc], n = { ...w, pc: w.pc + 1 }
  if (op === 'write()') return { ...n, cache: true }
  // fsync comes back only when the disk says it has the data.
  if (op === 'fsync()') return { ...n, disk: true }
  return { ...n, said: true }
}
/** Left alone, the kernel writes its copy to the disk by itself. */
export const later = (w: World): World => ({ ...w, disk: w.disk || w.cache })
export const pull = (w: World): World => ({ ...w, app: false, cache: false, dead: true })
export const lied = (w: World) => w.dead && w.said && !w.disk
