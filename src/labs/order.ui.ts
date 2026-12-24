import { fresh, handle, type Shop } from './order'
import { play, type State, type Ui } from './play'
import { chip, lane, note, place, table } from './scene'

type Where = 'idle' | 'ask' | 'reply' | 'waiting' | 'done'
interface S extends State { shop: Shop; where: Where; tries: number; reply: number }
const KEY = 'k7'
const begin = (keys: boolean, say: string): S => ({ shop: fresh(keys), where: 'idle', tries: 0, reply: 0, say })

export const ui: Ui<S> = {
  h: 322,
  start: () => begin(false, 'One click on Buy sends one request. You decide what gets through.'),
  keys: (s) => [
    ...(s.where === 'ask' || s.where === 'reply' ? [{ id: 'pass', text: 'Let it arrive' }, { id: 'kill', text: 'Destroy it', tone: 'quiet' as const }] : s.where === 'idle' ? [{ id: 'buy', text: 'Click Buy, once' }] : s.where === 'waiting' ? [{ id: 'wait', text: 'Waiting…', off: true }] : [{ id: 'again', text: 'Start over' }]),
    { id: 'nokey', group: 'Idempotency key', text: 'No key', on: !s.shop.keys }, { id: 'key', group: 'Idempotency key', text: 'With a key', on: s.shop.keys },
  ],
  act: (s, id) => {
    if (id === 'nokey') return begin(false, 'The request carries no key. Every POST is new to the server.')
    if (id === 'key') return begin(true, 'Each click now gets its own key, k7, and a retry carries the same one. Try to buy twice.')
    if (id === 'again') return begin(s.shop.keys, 'One click on Buy sends one request.')
    const base: S = { ...s, auto: undefined }
    if (id === 'buy') return { ...base, where: 'ask', tries: 1, say: 'The order is on its way. Let it arrive, or destroy it?' }
    if (id === 'auto') return { ...base, where: 'ask', tries: s.tries + 1, say: 'Nobody clicked. The app sends the same request again, by itself.' }
    if (id === 'kill') return { ...base, where: 'waiting', auto: 1900, say: s.where === 'ask' ? 'The request is gone. The server never heard of it. The app waits for an answer.' : 'The reply is gone. The order exists, but the app doesn’t know. To the app this looks exactly like a lost request.' }
    if (s.where === 'ask') {
      const r = handle(s.shop, KEY), n = r.shop.orders.length
      const next: S = { ...base, shop: r.shop, reply: r.id, where: 'reply', say: !r.made ? `The server has seen k7. It makes nothing new and sends the first answer again: order ${r.id}.` : `Order ${r.id} is made, and the reply is on its way. Let it arrive?` }
      return n > 1 ? { ...next, where: 'done', won: `One click, two books. The reply got lost, and the app couldn’t tell that from a lost request, so it did the sensible thing and asked again. A POST does its work every time it arrives.`, after: ['key', 'Now try it with a key'] } : next
    }
    return { ...base, where: 'done', say: s.tries === 1 ? 'One click, one order. Nothing got lost, so nobody had to try again.' : s.shop.keys ? `One click, ${s.tries} requests, one order. The key made the retry safe.` : 'One click, two requests, one order. The first request never arrived, so the retry did no harm. What if the server had already done the work?' }
  },
  view: (s) => {
    const x = 50, wait = s.where === 'waiting', k = s.shop.keys ? ', key k7' : ''
    return lane('there', 22, 78, 84) + lane('back', 22, 78, 134)
      + place('app', 13, 112, 'phone', 'you', 'Shop app', wait ? 'waiting' : '') + place('srv', 87, 112, 'server', 'srv', 'Server')
      + (s.where === 'ask' ? chip(`ask${s.tries}`, x, 82, `POST /orders${k}`, 'you', s.tries > 1 ? 'again' : '') : '')
      + (s.where === 'reply' ? chip(`re${s.tries}`, x, 132, `201, order ${s.reply}`, 'srv') : '')
      + note('clicks', 50, 26, s.tries ? `1 click, ${s.tries} ${s.tries === 1 ? 'request' : 'requests'}` : 'No clicks yet', 'strong')
      + table('t', 50, 186, 90, 'What the server has stored', ['Order', 'Item', ...(s.shop.keys ? ['Key'] : [])], s.shop.orders.length ? s.shop.orders.map((o, i) => [[o.id, i ? 'bad' : 'srv'], ['One book', i ? 'bad' : 'srv'], ...(s.shop.keys ? [[o.key ?? '', 'srv'] as [string, 'srv']] : [])]) : [['none', '', ...(s.shop.keys ? [''] : [])]])
  },
}
export const mount = play(ui)
