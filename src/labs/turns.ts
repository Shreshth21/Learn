/** Three jobs that arrive together, on one core. */
export const JOBS = { A: 24, B: 3, C: 3 } as const
export type Job = keyof typeof JOBS
export interface Slice { job: Job; from: number; to: number }
export const inOrder = (order: Job[]): Slice[] => { let t = 0; return order.map((job) => ({ job, from: t, to: (t += JOBS[job]) })) }
/** Equal slices, in turn. */
export function inTurns(quantum: number): Slice[] {
  const left = { ...JOBS } as Record<Job, number>, queue: Job[] = ['A', 'B', 'C'], out: Slice[] = []
  for (let t = 0, j: Job | undefined; (j = queue.shift()); ) { const n = Math.min(quantum, left[j]); const last = out.at(-1); if (last?.job === j) last.to += n; else out.push({ job: j, from: t, to: t + n }); t += n; left[j] -= n; if (left[j]) queue.push(j) }
  return out
}
/** Time in the queue: the moment it ends, minus what it needed. */
export const waits = (s: Slice[]) => (['A', 'B', 'C'] as Job[]).filter((j) => s.some((x) => x.job === j)).map((j) => Math.max(...s.filter((x) => x.job === j).map((x) => x.to)) - JOBS[j])
export const average = (s: Slice[]) => { const w = waits(s); return w.reduce((a, b) => a + b, 0) / w.length }
