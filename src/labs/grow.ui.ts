import { busy, CORE, finish, fresh, full, give, MOST, ROOM, type Pool } from './grow'
import { play, type State, type Ui } from './play'
import { chip, cube, note, pit, place } from './scene'

interface S extends State { p: Pool }
const X = [16, 38, 62, 84]
const begin = (room: number | null, say: string): S => ({ p: fresh(room), say })

export const ui: Ui<S> = {
  h: 306,
  start: () => begin(null, 'A pool with two threads that may grow to four. Hand over some tasks and see when the third one starts.'),
  keys: ({ p }) => [
    { id: 'give', text: 'Hand over a task', off: full(p) }, { id: 'done', text: 'One task is done', tone: 'dns', off: !busy(p) }, { id: 'reset', text: 'Start over', tone: 'quiet', off: p.next === 1 },
    { id: 'no', group: 'The queue', text: 'Queue without a limit', on: p.room === null }, { id: 'three', group: 'The queue', text: `Room for ${ROOM}`, on: p.room !== null },
  ],
  act: ({ p }, id) => {
    if (id === 'no') return begin(null, 'No limit. That’s what you get from newFixedThreadPool, and from Spring Boot if you set nothing.')
    if (id === 'three') return begin(ROOM, 'A new pool. Its queue has room for three tasks.')
    if (id === 'reset') return begin(p.room, 'A new pool, without any threads yet. They start when they’re needed.')
    if (id === 'done') {
      const { pool, done, took } = finish(p)
      return { p: pool, say: took !== null ? `Task ${done} is done. Its thread takes number ${took}, the first in the queue.` : pool.threads.length < p.threads.length ? `Task ${done} is done and nobody is waiting. The extra thread goes again.` : `Task ${done} is done. Its thread stays and waits for more.` }
    }
    const { pool, where } = give(p), n = p.next, w = pool.waiting
    if (where === 'extra' && pool.threads.length === CORE + 1) return { p: pool, say: '', won: `Task ${n} got a third thread, because the queue was full. It even runs before ${w.join(', ')}, which were here first. A pool only grows when its queue is full. If the queue has no limit, that never happens.`, after: ['give', 'Hand over one more'] }
    if (where === 'refused') return { p: pool, say: `RejectedExecutionException. ${MOST} threads are busy, ${ROOM} tasks are waiting, and task ${n} is refused. Your code has to deal with it.` }
    if (where === 'extra') return { p: pool, say: `Task ${n} gets the fourth thread. That’s the most this pool may have.` }
    if (where === 'queue') return { p: pool, say: full(pool) ? `${w.length} tasks are waiting for two threads, and it could go on like this until the memory is full. There won’t be a third one. Try a queue with a limit.` : `Both threads are busy, so task ${n} goes into the queue. Four threads are allowed, but there’s still room in the queue.` }
    return { p: pool, say: where === 'new' ? `Task ${n} gets a thread of its own right away.` : `A thread was idle and takes task ${n}.` }
  },
  view: ({ p }) => {
    return X.map((x, i) => place(`t${i}`, x, 58, 'thread', i < p.threads.length ? (i < CORE ? 'srv' : 'dns') : 'mid', i < CORE ? `Thread ${i + 1}` : `Extra ${i - CORE + 1}`, i >= p.threads.length ? 'not started' : p.threads[i] === null ? 'idle' : `runs ${p.threads[i]}`, i < p.threads.length ? '' : 'dim')).join('')
      + p.threads.map((n, i) => (n === null ? '' : cube(`n${n}`, X[i]!, 130, n, 'you', 's'))).join('')
      + pit('q', 50, 160, 92, 94, p.room === null ? 'Queue, no limit' : `Queue, room for ${p.room}`)
      + (p.room === null ? '' : Array.from({ length: p.room }, (_, i) => note(`r${i}`, 16 + i * 12, 206, '·')).join(''))
      + p.waiting.map((n, i) => cube(`n${n}`, 16 + (i % 7) * 11.4, 203 + Math.floor(i / 7) * 32, n, 'you', 's')).join('')
      + (p.refused.length ? chip('x', 50, 282, `refused: ${p.refused.slice(-4).join(', ')}`, 'bad') : note('x0', 50, 282, 'none refused', 'good'))
  },
}
export const mount = play(ui)
