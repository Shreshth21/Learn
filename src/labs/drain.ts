/** Three servers behind a load balancer. One tick is one second. */
export const LONG = 3, EVERY = 2, FAILS = 2
export interface Server { up: boolean; /** Answers its health check with yes. */ ready: boolean; /** Failed checks in a row. */ bad: number; /** Whether the balancer sends it work. */ on: boolean; /** Seconds left for each request in hand. */ jobs: number[] }
export interface World { t: number; turn: number; servers: Server[]; failed: number; served: number }
const server = (jobs: number[]): Server => ({ up: true, ready: true, bad: 0, on: true, jobs })
export const fresh = (): World => ({ t: 0, turn: 0, servers: [server([1]), server([2]), server([3])], failed: 0, served: 0 })
const edit = (w: World, i: number, p: Partial<Server>): World => ({ ...w, servers: w.servers.map((s, j) => (j === i ? { ...s, ...p } : s)) })
export const notReady = (w: World, i: number) => edit(w, i, { ready: false })
/** Switching off breaks everything the server has in hand. */
export const off = (w: World, i: number): World => ({ ...edit(w, i, { up: false, ready: false, jobs: [] }), failed: w.failed + w.servers[i]!.jobs.length })
export function tick(w: World): World {
  let { turn, failed, served } = w
  const t = w.t + 1
  const servers = w.servers.map((s) => {
    const left = s.jobs.map((j) => j - 1), n = { ...s, jobs: left.filter((j) => j > 0) }
    served += left.length - n.jobs.length
    // The health check comes every two seconds. Two failures in a row, and the server is out.
    if (t % EVERY === 0) { n.bad = s.ready ? 0 : s.bad + 1; n.on = s.ready || (s.on && n.bad < FAILS) }
    return n
  })
  // One new request a second goes to the next server on the list.
  const on = servers.map((s, i) => (s.on ? i : -1)).filter((i) => i >= 0)
  if (on.length) { const to = on.find((i) => i >= turn % servers.length) ?? on[0]!; if (servers[to]!.up) servers[to]!.jobs.push(LONG); else failed++; turn = to + 1 }
  return { t, turn, servers, failed, served }
}
