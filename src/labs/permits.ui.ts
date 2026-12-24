import { arrive, free, inside, leave, lost, open, ROOMS, stuck, type Hall } from './permits'
import { play, type State, type Ui } from './play'
import { cube, note, pit, place } from './scene'

interface S extends State { hall: Hall; safe: boolean }
const MOST = 4, X = [18, 50, 82]
const begin = (safe: boolean, say: string): S => ({ hall: open(), safe, say })
const count = (n: number) => `${n} ${n === 1 ? 'permit' : 'permits'}`

export const ui: Ui<S> = {
  h: 322,
  start: () => begin(false, 'Three rooms and three permits. A thread takes a permit, goes in, and gives it back when it leaves.'),
  keys: (s) => [
    { id: 'arrive', text: 'A thread arrives', off: s.hall.queue.length >= MOST || !!s.won },
    { id: 'finish', text: 'One finishes', tone: 'quiet', off: !inside(s.hall) }, { id: 'crash', text: 'One crashes', tone: 'quiet', off: !inside(s.hall) },
    { id: 'plain', group: 'When a thread crashes', text: 'No finally', on: !s.safe }, { id: 'safe', group: 'When a thread crashes', text: 'release() in finally', on: s.safe },
  ],
  act: (s, id) => {
    if (id === 'plain') return begin(false, 'Now release() is the last line. A thread that crashes never gets there.')
    if (id === 'safe') return begin(true, 'Now release() sits in finally, so it runs after a crash too. Try to block the rooms again.')
    const h = s.hall, base = { ...s, won: undefined, after: undefined }
    if (id === 'arrive') {
      const n = arrive(h), t = h.next
      if (stuck(n)) return { ...base, hall: n, say: `Thread ${t} waits.`, won: `Three empty rooms, and thread ${t} waits for ever. A semaphore counts permits, not people, and every crash took one away. There’s no error to find. The service just gets slower, then stops.`, after: ['safe', 'Put release() in finally'] }
      return { ...base, hall: n, say: free(h) ? `Thread ${t} takes a permit and goes in. ${free(n) ? `${count(free(n))} left.` : 'That was the last one.'}` : `No permit left, so thread ${t} sleeps in the queue. ${inside(n) < ROOMS ? 'Even though a room is empty.' : ''}`.trim() }
    }
    const t = Math.min(...h.rooms.filter((x) => x !== null)), back = id === 'finish' || s.safe, n = leave(h, back), first = h.queue[0]
    const what = id === 'finish' ? `Thread ${t} is done` : `Thread ${t} crashed`
    if (!back) return { ...base, hall: n, say: `${what} before release(). Its room is empty, but its permit is gone. ${count(ROOMS - lost(n))} ${ROOMS - lost(n) === 1 ? 'exists' : 'exist'} now.` }
    return { ...base, hall: n, say: `${what}${id === 'crash' ? ', but finally still ran' : ''}. ${first === undefined ? 'The permit goes back.' : `The permit goes to thread ${first}, which wakes up and goes in.`}` }
  },
  view: (s) => {
    const h = s.hall, gone = lost(h)
    return pit('tray', 50, 8, 92, 58, 'Free permits') + (gone ? note('gone', 22, 47, `${gone} lost`, 'bad') : '')
      + X.map((x, i) => place(`room${i}`, x, 130, 'door', 'mid', `Room ${i + 1}`)).join('')
      + pit('line', 50, 218, 92, 92, 'Waiting for a permit', stuck(h) ? 'warn' : '')
      + h.permits.map((p, i) => (p === 'gone' ? '' : p === 'tray' ? cube(`p${i}`, 58 + i * 14, 37, '', 'lock', 's') : cube(`p${i}`, X[p]! + 9, 138, '', 'lock', 's'))).join('')
      + h.rooms.map((t, i) => (t === null ? '' : cube(`t${t}`, X[i]! - 4, 122, t, 'you'))).join('')
      + h.queue.map((t, i) => cube(`t${t}`, 17 + i * 17, 272, t, 'you')).join('')
  },
}
export const mount = play(ui)
