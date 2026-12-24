/** A pool of threads on a few cores. Each request computes for `cpu` ms and waits for `wait` ms. Averages, with a steady stream of work. */
export interface Pool { rate: number; ms: number; running: number; waiting: number; queued: number }
export const best = (cores: number, cpu: number, wait: number) => cores * (1 + wait / cpu)
export function pool(threads: number, cores: number, cpu: number, wait: number): Pool {
  // Either the threads are the limit, or the cores are.
  const perMs = Math.min(threads / (cpu + wait), cores / cpu), running = perMs * cpu, waiting = perMs * wait
  return { rate: perMs * 1000, ms: threads / perMs, running, waiting, queued: threads - running - waiting }
}
