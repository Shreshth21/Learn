import { change, DAY, start, ttl, wait, type World } from './move'
import { play, type State, type Ui } from './play'
import { chip, note, place, put, wires } from './scene'

interface S extends State { w: World }
const time = (m: number) => { const h = Math.floor(m / 60), r = Math.round(m % 60); return h ? `${h} h${r ? ` ${r} min` : ''}` : `${r} min` }
const Y = [44, 128, 212]

export const ui: Ui<S> = {
  h: 300,
  start: () => ({ w: start(), say: 'Three resolvers remember the old address, each for a different time. The record says: keep it for 24 hours.' }),
  keys: ({ w }) => [
    { id: 'long', group: 'TTL', text: 'TTL 24 hours', on: w.rec.ttl === DAY, off: w.changed !== null }, { id: 'short', group: 'TTL', text: 'TTL 5 minutes', on: w.rec.ttl === 5, off: w.changed !== null },
    { id: 'go', text: 'Change the address', off: w.changed !== null }, { id: 'reset', text: 'Start over', tone: 'quiet' },
    { id: 'w5', text: 'Wait 5 min', tone: 'quiet', off: w.done !== null }, { id: 'w6', text: 'Wait 6 hours', tone: 'quiet', off: w.done !== null },
  ],
  act: ({ w }, id) => {
    if (id === 'reset') return { ...ui.start() }
    if (id === 'long' || id === 'short') { const n = ttl(w, id === 'short' ? 5 : DAY); return { w: n, say: id === 'short' ? 'The record now says 5 minutes. But the resolvers don’t know yet: they won’t look at it until their copy runs out.' : 'The record says 24 hours again.' } }
    if (id === 'go') { const n = change(w), left = Math.max(...w.caches.map((c) => c.until - w.now)); return { w: n, say: left > 5 ? `The record has the new address. Nobody was told. One resolver will keep sending people to the old server for ${time(left)}.` : 'The record has the new address, and every copy out there is 5 minutes old at most.' } }
    const n = wait(w, id === 'w5' ? 5 : 360), old = n.caches.filter((c) => c.ip === 'old').length
    if (n.done !== null) return n.done <= 5
      ? { w: n, say: '', won: 'Everyone moved within 5 minutes. You can’t push a DNS change to anyone. You can only shorten how long people remember, and that itself takes one full old TTL to reach them.' }
      : { w: n, say: `Everyone has the new address, but the last one took ${time(n.done)}. Start over. What could you have done the day before?` }
    if (n.changed !== null) return { w: n, say: `${time(n.now - n.changed)} after the change, ${old} of 3 still ${old === 1 ? 'sends' : 'send'} people to the old server.` }
    const all = n.caches.every((c) => c.until - n.now <= 5)
    return { w: n, say: all ? 'Every resolver has picked up the short TTL. Now nobody remembers anything for more than 5 minutes.' : n.rec.ttl === 5 ? 'Whoever’s copy ran out has seen the 5 minutes. The others still go by the old 24 hours.' : 'Copies ran out and were fetched again, for another 24 hours. Waiting alone changes nothing.' }
  },
  view: ({ w }) => wires(300, Y.map((y, i) => [24, y, 82, w.caches[i]!.ip === 'old' ? 70 : 206, w.caches[i]!.ip === 'old' ? '' : 'srv'] as [number, number, number, number, string]))
    + Y.map((y, i) => { const c = w.caches[i]!; return place(`r${i}`, 14, y, 'book', 'dns', `Resolver ${i + 1}`) + chip(`c${i}`, 45, y - 2, `${c.ip}, ${time(c.until - w.now)} left`, c.ip === 'old' ? 'mid' : 'srv') }).join('')
    + place('old', 86, 80, 'server', 'mid', 'Old server', '', w.done !== null ? 'dim' : '') + place('new', 86, 216, 'server', 'srv', 'New server', '', w.changed === null ? 'dim' : '')
    + put('rec', 50, 262, `The record: <b>${w.rec.ip}</b> address, keep for <b>${w.rec.ttl === 5 ? '5 min' : '24 h'}</b>`, 'note record top')
    + note('clock', 80, 14, `Clock: ${w.now ? time(w.now) : '0'}`, 'strong'),
}
export const mount = play(ui)
