/** How a Deployment replaces its pods: four copies, at most one more than that, and at least three that are ready. */
export const WANT = 4, SURGE = 1, DOWN = 1
export type Probe = 'none' | 'live' | 'ready'
export interface Pod { slot: number; version: string; running: boolean; ready: boolean; restarts: number }
export interface World { probe: Probe; target: string; pods: Pod[]; tick: number }
/** Version 2.0 runs, but never answers. */
export const answers = (version: string) => version !== '2.0'
const pod = (slot: number, version: string, running: boolean): Pod => ({ slot, version, running, ready: running, restarts: 0 })
export const fresh = (probe: Probe): World => ({ probe, target: '1.8', tick: 0, pods: Array.from({ length: WANT }, (_, i) => pod(i, '1.8', true)) })
export const ship = (w: World, version: string): World => plan({ ...w, target: version, tick: 0 })
const ready = (pods: Pod[]) => pods.filter((p) => p.ready).length

/** Start new pods and remove old ones, as far as the two limits allow. */
function plan(w: World): World {
  let pods = w.pods
  for (let before = -1; before !== pods.length + 100 * pods.filter((p) => p.version === w.target).length;) {
    before = pods.length + 100 * pods.filter((p) => p.version === w.target).length
    while (pods.length < WANT + SURGE && pods.filter((p) => p.version === w.target).length < WANT) pods = [...pods, pod([0, 1, 2, 3, 4].find((s) => !pods.some((p) => p.slot === s))!, w.target, false)]
    for (;;) {
      // Old pods that aren't ready go first. The others only while enough are left.
      const old = pods.filter((p) => p.version !== w.target), go = old.find((p) => !p.ready) ?? (ready(pods) - 1 >= WANT - DOWN ? old[0] : undefined)
      if (!go) break
      pods = pods.filter((p) => p !== go)
    }
  }
  return { ...w, pods }
}
/** Some seconds pass: containers that were starting run now, the probes are asked, and the plan goes on. */
export const tick = (w: World): World => plan({ ...w, tick: w.tick + 1, pods: w.pods.map((p) => ({ ...p, running: true, ready: w.probe !== 'ready' || answers(p.version), restarts: p.restarts + (w.probe === 'live' && p.running && !answers(p.version) ? 1 : 0) })) })
/** Of 100 customers, how many land on a pod that doesn't answer. */
export const errors = (w: World) => { const r = w.pods.filter((p) => p.ready); return r.length ? Math.round((100 * r.filter((p) => !answers(p.version)).length) / r.length) : 100 }
export const done = (w: World) => w.pods.length === WANT && w.pods.every((p) => p.version === w.target && p.ready)
/** Nothing will change any more: it's finished, or it waits for pods that never get ready. */
export const still = (w: World) => done(w) || (w.probe === 'ready' && w.pods.every((p) => p.running && p.ready === answers(p.version)) && w.pods.some((p) => !p.ready))
