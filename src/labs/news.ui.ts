import { good, hour, type How } from './news'
import { play, type State, type Ui } from './play'
import { meter, note, place, put } from './scene'

interface S extends State { how: How; every: number; news: number }
const STEPS = [1, 2, 5, 10, 20, 30, 60], NEWS = [6, 12, 30, 60, 120, 240]
const HOW = { poll: 'Ask again and again', long: 'Ask and hold', sse: 'Server sends' } as const
/** One minute on a strip: when the browser asks, when news happens, and how long it takes to hear it. */
const strip = (s: S) => {
  const gap = 3600 / s.news, t: number[] = []
  for (let x = Math.min(17.5, gap * 0.58); x < 60; x += gap) t.push(x)
  const asks = s.how === 'poll' ? Array.from({ length: Math.ceil(60 / s.every) }, (_, i) => i * s.every) : s.how === 'long' ? [0, ...t] : [0]
  const w = s.every === 1 ? 2.4 : 4
  return `<svg viewBox="0 0 600 92" preserveAspectRatio="none" aria-hidden="true"><path class="base" d="M0 24H600M0 68H600"/>${s.how === 'poll' ? '' : '<path class="open" d="M0 24H600"/>'}${asks.map((a) => `<path class="ask" style="stroke-width:${w}" d="M${a * 10 + 2} 8V40"/>`).join('')}${t.map((n) => { const heard = s.how === 'poll' ? Math.min(60, Math.ceil(n / s.every) * s.every) : n; return `<path class="late" d="M${n * 10} 68H${heard * 10}"/><path class="new" d="M${n * 10} 52V84"/>` }).join('')}</svg>`
}

export const ui: Ui<S> = {
  h: 312,
  start: () => ({ how: 'poll', every: 10, news: 120, say: 'The browser asks “anything new?” every 10 seconds. That’s 360 requests an hour, and news can be 10 seconds old.' }),
  dials: (s) => [
    ...(s.how === 'poll' ? [{ id: 'every', label: 'Ask every', min: 0, max: STEPS.length - 1, step: 1, value: STEPS.indexOf(s.every), text: s.every === 1 ? 'second' : `${s.every} seconds` }] : []),
    { id: 'news', label: 'News per hour', min: 0, max: NEWS.length - 1, step: 1, value: NEWS.indexOf(s.news), text: String(s.news) },
  ],
  keys: (s) => (['poll', 'long', 'sse'] as How[]).map((h) => ({ id: h, group: 'How to hear it', text: HOW[h], on: s.how === h })),
  act: (s, id, v) => {
    const n: S = { how: id in HOW ? (id as How) : s.how, every: id === 'every' ? STEPS[v!]! : s.every, news: id === 'news' ? NEWS[v!]! : s.news, say: '' }, h = hour(n.how, n.every, n.news)
    if (good(h)) return { ...n, won: n.how === 'sse' ? 'One request, and every piece of news at once. Asking can’t do both: often is expensive, and seldom is late. The way out is to let the server speak first.' : `${h.requests} requests, and no delay, because the server holds each question until it has something to say. But every piece of news still costs a request, so with a lot of news this stops working. Try it.` }
    if (n.how === 'poll') return { ...n, say: h.late <= 1 ? `News arrives within a second. But that’s ${h.requests.toLocaleString('en-US')} requests an hour from one browser, and nearly all of them get “no”.` : h.requests < 100 ? `Only ${h.requests} requests an hour. But news can be ${h.late} seconds old.` : `${h.requests} requests an hour, and up to ${h.late} seconds late. Turn it one way, and the other gets worse.` }
    return { ...n, say: `No delay any more. But there’s so much news that it still takes ${h.requests} requests an hour, one for each.` }
  },
  view: (s) => {
    const h = hour(s.how, s.every, s.news)
    return place('b', 14, 52, 'laptop', 'you', 'Browser') + place('s', 86, 52, 'server', 'srv', 'Server') + note('m', 50, 44, 'One minute, left to right') + put('st', 50, 116, strip(s), 'strip top', 91)
      + note('k', 50, 101, s.how === 'poll' ? 'Blue asks, green is news, red is the delay' : s.how === 'long' ? 'The question stays open until there’s news' : 'One open line, and the server uses it')
      + meter('q', 50, 212, 91, Math.log10(h.requests + 1) / 3.6, h.requests < 100 ? 'srv' : 'bad', 'Requests per hour', h.requests.toLocaleString('en-US')) + meter('l', 50, 260, 91, h.late / 60, h.late <= 1 ? 'srv' : 'bad', 'News is late by up to', h.late ? `${h.late} s` : 'nothing')
  },
}
export const mount = play(ui)
