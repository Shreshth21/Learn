import { play, type State, type Ui } from './play'
import { chip, cube, lane, note, place } from './scene'
import { calls } from './storm'

interface S extends State { n: number; all: boolean }
const x = [11, 37, 63, 89]

export const ui: Ui<S> = {
  h: 292,
  start: () => ({ n: 1, all: true, say: 'The database is too slow today, so every call fails. Nobody tries twice yet: one click, one call.' }),
  dials: (s) => [{ id: 'n', label: 'Each one tries', min: 1, max: 4, step: 1, value: s.n, text: s.n === 1 ? 'once' : `${s.n} times` }],
  keys: (s) => [{ id: 'all', group: 'Who tries again', text: 'All three', on: s.all }, { id: 'one', group: 'Who tries again', text: 'Only the page', on: !s.all }],
  act: (s, id, v) => {
    const n: S = { n: id === 'n' ? v! : s.n, all: id === 'one' ? false : id === 'all' ? true : s.all, say: '' }, c = calls(n.n, n.all), last = c[2]!
    if (last === 64) return { ...n, won: '4 × 4 × 4 = 64. Each layer does something sensible, and together they hit a struggling database with 64 times the load, at the worst possible moment. Retries multiply. They don’t add up.', after: ['one', 'Now let only one of them retry'] }
    return { ...n, say: n.n === 1 ? 'One click, one call.' : n.all ? `${c.join(', then ')}. The database gets ${last} calls for one click.` : `Only the page tries again, and the others pass the error on. ${last} calls for the database instead of ${calls(n.n, true)[2]}. The user gets just as many tries.` }
  },
  view: (s) => {
    const c = calls(s.n, s.all), n = c[2]!
    return lane('l', 11, 89, 62) + place('p', x[0]!, 68, 'phone', 'you', 'Page') + place('s', x[1]!, 68, 'server', 'dns', 'Shop') + place('y', x[2]!, 68, 'server', 'dns', 'Payment') + place('d', x[3]!, 68, 'db', n > 16 ? 'bad' : 'srv', 'Database')
      + c.map((k, i) => chip(`c${i}`, (x[i]! + x[i + 1]!) / 2, 24, k, i === 2 && n > 16 ? 'bad' : i ? 'dns' : 'you')).join('')
      + note('h', 50, 142, 'What the database gets for one click') + Array.from({ length: n }, (_, i) => cube(`q${i}`, 50 + ((i % 16) - (Math.min(16, n) - 1) / 2) * 5.6, 172 + Math.floor(i / 16) * 27, '', n > 16 ? 'bad' : 'srv', 'xs')).join('')
  },
}
export const mount = play(ui)
