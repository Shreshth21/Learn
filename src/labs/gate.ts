/** Who can reach what in a small cloud network. */
export type From = 'nobody' | 'app' | 'anyone'
export interface Box { /** The subnet's route table sends 0.0.0.0/0 to the internet gateway. */ route: boolean; ip: boolean; from: From }
export interface World { app: Box; db: Box }
export const fresh = (): World => ({ app: { route: false, ip: false, from: 'nobody' }, db: { route: true, ip: true, from: 'anyone' } })
/** From outside, all three have to be right: a route, a public address, and a firewall that lets you in. */
export const outside = (b: Box): 'open' | 'no route' | 'no public address' | 'firewall' => (!b.route ? 'no route' : !b.ip ? 'no public address' : b.from !== 'anyone' ? 'firewall' : 'open')
/** Inside the network there's always a route. Only the firewall counts. */
export const inside = (w: World) => w.db.from !== 'nobody'
export const solved = (w: World) => outside(w.app) === 'open' && outside(w.db) !== 'open' && inside(w)
