import { fresh, inside, outside, solved, type Box, type From, type World } from './gate'
import { play, type State, type Ui } from './play'
import { chip, place, table, wires, type Cell } from './scene'

interface S extends State { w: World }
const NEXT: Record<'app' | 'db', From[]> = { app: ['nobody', 'anyone'], db: ['nobody', 'app', 'anyone'] }, LABEL = { nobody: 'nobody', app: 'the app', anyone: 'anyone' }

export const ui: Ui<S> = {
  h: 356,
  start: () => ({ w: fresh(), say: 'Somebody was in a hurry: the whole internet can reach the database, and nobody can reach the app. Press the settings to change them.' }),
  keys: () => [{ id: 'reset', text: 'Start over', tone: 'quiet' }],
  act: ({ w }, id) => {
    if (id === 'reset') return ui.start()
    const [who, what] = id.split('-') as ['app' | 'db', keyof Box], b = w[who], list = NEXT[who]
    const n: World = { ...w, [who]: { ...b, ...(what === 'from' ? { from: list[(list.indexOf(b.from) + 1) % list.length]! } : what === 'route' ? { route: !b.route } : { ip: !b.ip }) } }
    if (solved(n)) {
      const d = outside(n.db)
      return { w: n, say: '', won: `People reach the app, the app reaches the database, and nobody else does. ${d === 'no route' ? 'Without a route to the internet gateway, the database’s subnet is private, whatever else is set.' : d === 'firewall' ? 'The firewall holds. But its subnet still has a route to the internet, so one wrong rule would open it again. Take the route away as well.' : 'It has no public address. Take away the route too, and the subnet is private for good.'}` }
    }
    const a = outside(n.app), d = outside(n.db)
    if (d === 'open') return { w: n, say: `The database is still open to the whole internet.${who === 'app' && a !== 'open' ? ` And the app isn’t reachable: ${a === 'firewall' ? 'its firewall lets nobody in' : a}.` : ''}` }
    if (!inside(n)) return { w: n, say: 'Now nobody reaches the database, not even your app. Inside the network there’s a route, but the firewall says no.' }
    return { w: n, say: `${who === 'db' ? 'The database is safe. ' : ''}The app isn’t reachable yet: ${a === 'no route' ? 'its subnet has no route to the internet gateway' : a === 'no public address' ? 'it has no public address' : 'its firewall lets nobody in'}.` }
  },
  view: ({ w }) => {
    const a = outside(w.app), d = outside(w.db), yes = (who: 'app' | 'db', what: 'route' | 'ip'): Cell => [w[who][what] ? 'yes' : 'no', w[who][what] ? 'dns' : 'mid', `${who}-${what}`, `${what === 'route' ? 'Route to the internet' : 'Public address'} for the ${who === 'app' ? 'app' : 'database'}: ${w[who][what] ? 'yes' : 'no'}. Press to change`]
    const from = (who: 'app' | 'db'): Cell => [LABEL[w[who].from], w[who].from === 'nobody' ? 'mid' : w[who].from === 'app' ? 'srv' : 'dns', `${who}-from`, `The firewall of the ${who === 'app' ? 'app' : 'database'} lets in ${LABEL[w[who].from]}. Press to change`]
    return wires(356, [[17, 92, 82, 50, a === 'open' ? 'srv' : 'off'], [17, 92, 82, 156, d === 'open' ? 'bad' : 'off'], [84, 90, 84, 128, inside(w) ? 'srv' : 'off']])
      + place('i', 14, 98, 'cloud', 'mid', 'Internet') + place('a', 85, 48, 'server', 'srv', 'App') + place('d', 85, 156, 'db', d === 'open' ? 'bad' : 'lock', 'Database')
      + chip('ca', 50, 46, a === 'open' ? 'gets in' : a, a === 'open' ? 'srv' : 'mid') + chip('cd', 50, 148, d === 'open' ? 'gets in!' : d, d === 'open' ? 'bad' : 'mid')
      + table('t', 50, 206, 92, 'Your settings', ['', 'Route to internet', 'Public IP', 'Lets in'], [['App', yes('app', 'route'), yes('app', 'ip'), from('app')], ['Database', yes('db', 'route'), yes('db', 'ip'), from('db')]])
  },
}
export const mount = play(ui)
