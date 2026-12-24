import { play, type State, type Ui } from './play'
import { chip, lane, place, put } from './scene'
import { run, type Setup } from './spy'

interface S extends State { set: Setup; at: number }
const begin = (set: Setup, say: string): S => ({ set, at: -1, say })
const end = (s: S): S => {
  const r = run(s.set)
  if (r.stolen && s.set.tls) return { ...s, auto: undefined, say: '', won: 'You needed both: a place in the middle, and a client that doesn’t check certificates. Listening was never enough. Code does this to itself with curl -⁠k, or verify=False in Python.' }
  return { ...s, auto: undefined, say: r.stolen ? 'You read it, but that was plain HTTP, where anyone on the way can. Now get it over HTTPS.' : r.sent ? 'All you have is noise. Listening gets you nowhere.' : 'It hung up on you, and the password was never sent. Something about that client has to change.' }
}

export const ui: Ui<S> = {
  h: 268,
  start: () => begin({ seat: 'listen', tls: true, checks: true }, 'You’re on the same Wi-Fi as someone logging in to bank.example. Everything they send passes you.'),
  keys: (s) => [
    { id: 'go', text: 'Let them log in', off: !!s.auto },
    { id: 'listen', group: 'What you do', text: 'Just listen', on: s.set.seat === 'listen' }, { id: 'pose', group: 'What you do', text: 'Pose as the server', on: s.set.seat === 'pose' },
    { id: 'check', group: 'Their client', text: 'Checks certificates', on: s.set.checks && s.set.tls }, { id: 'nocheck', group: 'Their client', text: 'Check off', on: !s.set.checks && s.set.tls }, { id: 'http', group: 'Their client', text: 'Plain HTTP', on: !s.set.tls },
  ],
  act: (s, id) => {
    if (id === 'listen') return begin({ ...s.set, seat: 'listen' }, 'You only copy what goes past.')
    if (id === 'pose') return begin({ ...s.set, seat: 'pose' }, 'You catch their packets and answer them yourself, as if you were the bank.')
    if (id === 'check') return begin({ ...s.set, tls: true, checks: true }, 'Their client asks: who signed this certificate, and is it for bank.example?')
    if (id === 'nocheck') return begin({ ...s.set, tls: true, checks: false }, 'Someone turned the check off to get rid of an error.')
    if (id === 'http') return begin({ ...s.set, tls: false }, 'No encryption at all.')
    const at = id === 'go' ? 0 : s.at + 1, m = run(s.set).msgs
    return at >= m.length ? end({ ...s, at }) : { ...s, won: undefined, at, auto: 2300, say: m[at]!.note }
  },
  view: (s) => {
    const m = run(s.set).msgs, now = s.at >= 0 ? m[Math.min(s.at, m.length - 1)]! : null, pose = s.set.seat === 'pose', read = now && s.at >= m.length - 1
    return lane('l1', 14, pose ? 50 : 86, 74) + (pose ? lane('l2', 50, 86, 74, 'dim') : '')
      + place('c', 13, 80, 'laptop', 'you', 'Them') + place('s', 85, 80, 'server', 'srv', 'bank.example', '', pose ? 'dim' : '') + place('me', 50, pose ? 80 : 168, 'phone', 'bad', 'You, in the middle')
      + (now ? chip(`m${s.at >= m.length ? m.length - 1 : s.at}`, pose ? 32 : 50, 24, now.text, now.sealed ? 'lock' : now.from === 'client' ? 'you' : now.from === 'spy' ? 'bad' : 'srv') : '')
      + put('pad', 50, 214, `<small>What you can read</small><b>${!now ? 'Nothing yet' : now.from === 'spy' ? 'Your own message' : now.sealed ? '•••• •••• ••••' : now.text}</b>`, `notepad top${read && run(s.set).stolen ? ' got' : ''}`, 91)
  },
}
export const mount = play(ui)
