import { play, type State, type Ui } from './play'
import { chip, list, note, ops, place } from './scene'
import { canRun, fresh, outcomes, over, readerSteps, step, writerSteps, wrong, type World } from './stale'

interface S extends State { w: World }
const begin = (dbFirst: boolean, say: string): S => ({ w: fresh(dbFirst), say }), few = outcomes(true), many = outcomes(false)

export const ui: Ui<S> = {
  h: 298,
  start: () => begin(true, 'A price goes from 500 to 400 while someone reads it. The cache is empty. Who goes next?'),
  keys: ({ w }) => [
    { id: 'reader', text: canRun(w, 'reader') ? 'Run the reader' : 'Reader is done', tone: 'dns', off: !canRun(w, 'reader') }, { id: 'writer', text: canRun(w, 'writer') ? 'Run the writer' : 'Writer is done', off: !canRun(w, 'writer') },
    { id: 'reset', text: 'Start over', tone: 'quiet', off: w.r + w.w === 0 },
    { id: 'db', group: 'The writer', text: 'Database first', on: w.dbFirst }, { id: 'ca', group: 'The writer', text: 'Cache first', on: !w.dbFirst },
  ],
  act: ({ w }, id) => {
    if (id === 'db') return begin(true, 'The writer changes the database, then deletes the copy.')
    if (id === 'ca') return begin(false, 'The writer deletes the copy first, and changes the database after that. Better or worse?')
    if (id === 'reset') return begin(w.dbFirst, 'The cache is empty, and the price is 500.')
    const n = step(w, id as 'reader' | 'writer')
    if (wrong(n)) return { w: n, say: '', won: w.dbFirst ? `The reader picked up 500, paused, and put it into the cache after the writer had tidied up. Only ${few.wrong} of ${few.all} orders ends like this, so you’ll never see it in a test. Without a TTL, the old price would stay for ever.` : `That was easy. With the cache first, ${many.wrong} of ${many.all} orders end with the old price in the cache. With the database first, it’s ${few.wrong} of ${few.all}. So: database first, and a TTL for the rest.`, after: w.dbFirst ? ['ca', 'Try it with the cache first'] : ['db', 'Back to database first'] }
    if (over(n)) return { w: n, say: n.cache === null ? 'The copy is gone, and the next reader fetches 400. All is well.' : `The cache says ${n.cache} and so does the database. All is well. What if the reader were slower?` }
    if (id === 'writer') return { w: n, say: writerSteps(w.dbFirst)[w.w]!.startsWith('change') ? `The database now says 400.${w.r === 2 ? ' But the reader still has 500 in hand.' : ''}` : w.cache === null ? 'The writer deletes the copy, but there isn’t one.' : 'The copy is gone.' }
    return { w: n, say: w.r === 0 ? 'The cache has nothing, so the reader has to ask the database.' : w.r === 1 ? `The database says ${n.hand}. The reader has it in hand, but hasn’t stored it yet.` : `The reader puts ${n.cache} into the cache.` }
  },
  view: ({ w }) => place('r', 17, 44, 'laptop', 'mid', 'Reader') + place('w', 83, 44, 'tool', 'you', 'Writer')
    + list('lr', 17, 92, 32, 'dns', ops(readerSteps, w.r)) + list('lw', 83, 92, 32, 'you', ops(writerSteps(w.dbFirst), w.w))
    + place('c', 50, 88, 'ram', 'dns', 'Cache') + place('d', 50, 220, 'db', 'srv', 'Database')
    + chip('vc', 50, 28, w.cache ?? 'empty', w.cache === null ? 'mid' : w.cache === w.db ? 'srv' : 'bad', w.cache === null ? 'flat' : '') + chip('vd', 50, 160, w.db, 'srv')
    + (w.hand !== null && w.r < 3 ? chip('h', 17, 240, `has ${w.hand} in hand`, 'mid') : '') + (over(w) ? note('o', 83, 226, wrong(w) ? 'Nobody will fix it' : 'They agree', wrong(w) ? 'bad' : 'good') : ''),
}
export const mount = play(ui)
