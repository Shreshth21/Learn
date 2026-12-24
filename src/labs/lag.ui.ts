import { arrive, fresh, missing, post, reload, type World } from './lag'
import { play, type State, type Ui } from './play'
import { chip, place, put, wires } from './scene'

interface S extends State { w: World; from: boolean }
const begin = (own: boolean, say: string): S => ({ w: fresh(own), from: false, say })

export const ui: Ui<S> = {
  h: 304,
  start: () => begin(false, 'There are 2 comments. Yours goes to the primary. The page is read from the replica, to spread the load.'),
  keys: ({ w }) => [
    { id: 'post', text: 'Post a comment', off: w.main > 4 }, { id: 'reload', text: 'Reload the page' }, { id: 'arrive', text: 'Let the copy arrive', tone: 'quiet', off: !w.way },
    { id: 'rep', group: 'Your page is read from', text: 'The replica', on: !w.own }, { id: 'own', group: 'Your page is read from', text: 'The primary', on: w.own },
  ],
  act: ({ w }, id) => {
    if (id === 'rep') return begin(false, 'All pages are read from the replica.')
    if (id === 'own') return begin(true, 'After you’ve written something, your own pages come from the primary. Everyone else still reads the replica.')
    if (id === 'post') return { w: post(w), from: false, say: 'Saved on the primary. It says “thank you”, and the change sets off for the replica.' }
    if (id === 'arrive') return { w: arrive(w), from: false, say: 'The replica has caught up.' }
    const n = reload(w), m = missing(n)
    if (m) return { w: n, from: true, say: '', won: 'You posted it, the server said “thank you”, and it isn’t there. Nothing is broken and nothing is lost. The copy is a moment behind, and you happened to look at the copy. So most people post it again.', after: ['own', 'Read your own from the primary'] }
    return { w: n, from: true, say: w.main === 2 ? 'Two comments. Now post one.' : w.own ? `All ${n.page} are there, even though the replica ${w.way ? 'is still behind' : 'has caught up'}. It costs the primary a little work, but only for people who’ve just written.` : 'There it is. The copy had arrived before you looked. Be quicker.' }
  },
  view: ({ w, from }) => {
    const you = from && w.page !== null, bad = you && missing(w) > 0
    return wires(304, [[20, 88, 80, 62, w.own && you ? 'srv' : 'you'], [20, 88, 80, 208, !w.own && you ? 'bad' : 'off'], [84, 116, 84, 176, w.way ? 'dns' : 'off']])
      + place('y', 15, 92, 'phone', 'you', 'You') + place('p', 84, 62, 'db', 'srv', 'Primary', `${w.main} comments`) + place('r', 84, 210, 'db', 'dns', 'Replica', `${w.copy} comments`)
      + (w.way ? chip('w', 84, 145, `${w.way} on the way`, 'dns') : '')
      + put('pg', 27, 178, `<small>Your page</small><b>${w.page === null ? 'Not loaded' : `${w.page} comments`}</b>${bad ? '<em>yours isn’t there</em>' : ''}`, `notepad page top${bad ? ' got' : ''}`, 44)
  },
}
export const mount = play(ui)
