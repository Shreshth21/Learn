/** A program that keeps asking for memory inside a container. In MB. */
export const MACHINE = 16384, OTHERS = 3072
export interface World { limit: number; used: number; dead: boolean }
export const fresh = (limit: number): World => ({ limit, used: 128, dead: false })
/** The kernel counts the memory of the whole group. Over the limit, with nothing to give back, it ends a process. */
export const ask = (w: World, mb: number): World => { const used = w.used + mb; return used > w.limit ? { ...w, dead: true } : { ...w, used } }
/** A process ended by a signal is reported as 128 plus the number of the signal. */
export const exitCode = (signal: number) => 128 + signal
