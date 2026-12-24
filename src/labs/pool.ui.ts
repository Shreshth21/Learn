import { play, type State, type Ui } from './play'
import { best, pool } from './pool'
import { cube, meter, note, place } from './scene'

interface S extends State { n: number; job: 'db' | 'img'; high: boolean }
const CORES = 4, COST = { db: [10, 90], img: [100, 0] } as const
const now = (s: S) => pool(s.n, CORES, COST[s.job][0], COST[s.job][1]), top = (s: S) => best(CORES, COST[s.job][0], COST[s.job][1])
const begin = (job: 'db' | 'img', say: string): S => ({ n: 8, job, high: false, say })

export const ui: Ui<S> = {
  h: 316,
  start: () => begin('db', 'With 8 threads, most of them wait for the database, and the cores have little to do.'),
  dials: (s) => [{ id: 'n', label: 'Threads in the pool', min: 4, max: 80, step: 4, value: s.n, text: String(s.n) }],
  keys: (s) => [{ id: 'db', group: 'Kind of work', text: 'Database calls', on: s.job === 'db' }, { id: 'img', group: 'Kind of work', text: 'Resizing images', on: s.job === 'img' }],
  act: (s, id, v) => {
    if (id === 'db') return begin('db', 'Each request waits 90 ms for the database and computes for 10 ms.')
    if (id === 'img') return begin('img', 'Each picture is 100 ms of pure computing. Nobody ever waits for anything but a core.')
    const n: S = { ...s, n: v!, won: undefined, after: undefined }, p = now(n), t = top(n), r = Math.round(p.rate)
    if (n.n > t) return { ...n, high: true, say: `Still ${r} a second. ${Math.round(p.queued)} threads now stand in line for a core, so each request takes ${Math.round(p.ms)} ms instead of 100.` }
    if (n.n < t) return { ...n, say: `${r} requests a second. The cores are ${Math.round((p.running / CORES) * 100)}% busy, and the rest of the time nobody needs them.` }
    if (s.job === 'img') return { ...n, say: '', won: 'Four threads for four cores. There’s no waiting to fill, so a fifth thread would only stand in line. The share of waiting decides the size of a pool.', after: ['db', 'Back to database calls'] }
    return n.high ? { ...n, say: '', won: '40 threads. Each spends 90% of its time waiting, so ten of them keep one core busy: 4 × (1 + 90 ÷ 10). More threads don’t add speed, they add a queue.', after: ['img', 'Now try resizing images'] } : { ...n, say: `${r} a second, and all four cores are busy. Is that the most? Add a few more threads and see.` }
  },
  view: (s) => {
    const p = now(s), run = Math.round(p.running), wait = Math.round(p.waiting)
    let out = ''
    for (let c = 0; c < CORES; c++) out += place(`c${c}`, 14 + c * 24, 40, 'cpu', 'srv', '', '', p.running < c + 0.95 ? 'dim' : '')
    for (let i = 0; i < s.n; i++) out += cube(`t${i}`, 6 + (i % 20) * 4.65, 128 + Math.floor(i / 20) * 24, '', i < run ? 'you' : i < run + wait ? 'mid' : 'bad', 'xs')
    return out + note('lc', 50, 82, `4 cores, ${Math.round((p.running / CORES) * 100)}% busy`, 'strong')
      + note('ll', 50, 224, `${run} computing, ${wait} waiting for the database${p.queued >= 0.5 ? `, ${Math.round(p.queued)} in line` : ''}`.replace(s.job === 'img' ? ', 0 waiting for the database' : '§', ''))
      + meter('m1', 50, 246, 91, p.rate / 500, 'srv', 'Requests per second', String(Math.round(p.rate))) + (p.queued >= 0.5 ? note('ms', 50, 300, `Each one takes ${Math.round(p.ms)} ms`, 'bad') : note('ms', 50, 300, 'Each one takes 100 ms'))
  },
}
export const mount = play(ui)
