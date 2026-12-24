import { ask, fresh, LIFE, type Kind, type World } from './logout'
import { play, type State, type Ui } from './play'
import { chip, note, place, put, wires } from './scene'

interface S extends State { w: World; /** The last answer the thief got. */ got: boolean | null }
const begin = (kind: Kind, say: string): S => ({ w: fresh(kind), got: null, say })

export const ui: Ui<S> = {
  h: 290,
  start: () => begin('session', 'Asha is logged in. Someone has copied her login from her laptop. That someone is you.'),
  keys: ({ w }) => [
    { id: 'use', text: 'Use the copy' }, { id: 'out', text: 'Asha logs out', tone: 'quiet', off: w.out }, { id: 'wait', text: 'Wait 5 min', tone: 'quiet' }, { id: 'reset', text: 'Start over', tone: 'quiet' },
    { id: 'session', group: 'The login is', text: 'A session', on: w.kind === 'session' }, { id: 'jwt', group: 'The login is', text: 'A token (JWT)', on: w.kind === 'jwt' },
  ],
  act: (s, id) => {
    if (id === 'session') return begin('session', 'A session: the login is just a random number, and the server looks it up every time.')
    if (id === 'jwt') return begin('jwt', 'A token: it says who you are, it’s signed, and it’s good for 15 minutes. The server looks nothing up.')
    if (id === 'reset') return begin(s.w.kind, 'Asha is logged in, and you have a copy.')
    if (id === 'out') return { w: { ...s.w, out: true }, got: null, say: s.w.kind === 'session' ? 'She logs out. The server deletes the row with her session.' : 'She logs out. Her browser throws the token away. Yours is still in your pocket.' }
    if (id === 'wait') { const w = { ...s.w, now: s.w.now + 5 }; return { w, got: null, say: `${w.now} minutes since she logged in.${w.kind === 'jwt' && w.now >= LIFE ? ' The token has run out.' : ''}` } }
    const a = ask(s.w), n: S = { ...s, got: a.ok, say: '' }
    if (a.ok && s.w.out) return { ...n, won: `You’re in, although she logged out. The server only checked the signature and the time, and both were fine. Nobody asked whether she’s still logged in. A token can’t be called back, so give it a short life.`, after: ['session', 'Compare it with a session'] }
    return { ...n, say: a.ok ? 'You’re in. As long as she’s logged in, your copy is as good as hers. But she hasn’t logged out yet.' : a.why === 'no row' ? '401. The server looked for the session, and the row is gone. Your copy is worth nothing now.' : '401. The token has expired. You were too slow.' }
  },
  view: ({ w, got }) => wires(290, [[18, 58, 78, 96, w.out ? 'off' : 'you'], [18, 178, 78, 96, got === null ? 'off' : got ? 'bad' : 'off']])
    + place('a', 15, 58, 'laptop', 'you', 'Asha', w.out ? 'logged out' : 'logged in', w.out ? 'dim' : '') + place('t', 15, 180, 'laptop', 'bad', 'You', 'with a copy') + place('s', 80, 104, 'server', 'srv', 'Server')
    + (got === null ? '' : chip('g', 47, 150, got ? '200, her orders' : '401', got ? 'bad' : 'srv'))
    + put('r', 72, 178, w.kind === 'session' ? `<small>Sessions on the server</small><b>${w.out ? 'none' : 'a3f9: Asha'}</b>` : `<small>What the server checks</small><b>signature: ok<br>time left: ${w.now < LIFE ? `${LIFE - w.now} min` : 'none'}</b>`, 'notepad top', 50)
    + note('c', 50, 18, `${w.now} minutes after the login`),
}
export const mount = play(ui)
