import { play, type State, type Ui } from './play'
import { list, ops, place, table } from './scene'
import { canKid, canParent, fresh, kidSteps, parentSteps, runKid, runParent, type World } from './zombie'

interface S extends State { w: World; killed: boolean }
const begin = (asks: boolean, say: string): S => ({ w: fresh(asks), killed: false, say })

export const ui: Ui<S> = {
  h: 388,
  start: () => begin(true, 'A shell is about to start a program. You choose who runs next.'),
  keys: ({ w }) => [
    { id: 'p', text: w.parent === 'sleeping' ? 'Parent is asleep' : w.parent === 'gone' ? 'Parent has ended' : 'Run the parent', off: !canParent(w) },
    { id: 'k', text: w.kid === 'none' ? 'No child yet' : canKid(w) ? 'Run the child' : 'Child has ended', tone: 'dns', off: !canKid(w) },
    { id: 'reset', text: 'Start over', tone: 'quiet', off: w.pc === 0 },
    { id: 'asks', group: 'The parent', text: 'Parent asks', on: w.asks }, { id: 'never', group: 'The parent', text: 'Parent never asks', on: !w.asks },
  ],
  act: (s, id) => {
    if (id === 'asks') return begin(true, 'This parent calls wait(): how did my child do?')
    if (id === 'never') return begin(false, 'This parent has a bug. It never calls wait().')
    if (id === 'reset') return begin(s.w.asks, 'You choose who runs next.')
    if (id === 'kill') return { ...s, killed: true, won: undefined, say: 'Nothing changes. It’s already dead, so there’s nothing left to kill. Only the parent can clear it, or the end of the parent.' }
    const w = id === 'p' ? runParent(s.w) : runKid(s.w), n: S = { ...s, w, won: undefined, after: undefined }
    if (id === 'k') {
      if (w.kid === 'zombie') return { ...n, say: '', won: 'The child is finished, but its line is still there. The kernel keeps its exit code until the parent asks for it, and nobody has asked yet. That’s all a zombie is: no code, no memory, one line in a table.', after: ['kill', 'Try kill -9 101'] }
      if (w.kid === 'gone') return { ...n, say: w.adopted ? 'Its new parent, process 1, asked right away. No zombie.' : 'The parent was asleep in wait(), so it got the exit code at once. No zombie this time. Can the child end sooner?' }
      return { ...n, say: 'The child does its work.' }
    }
    if (w.parent === 'sleeping') return { ...n, say: 'The parent asks how the child did. It’s still running, so the parent sleeps until it ends.' }
    if (w.parent === 'gone') return { ...n, say: s.w.kid === 'zombie' ? 'The parent ended. Process 1 took over the zombie and cleared it.' : w.kid === 'running' ? 'The parent ended first. The child is an orphan now, and process 1 adopts it.' : 'The parent ended. Everything is tidy.' }
    if (s.w.pc === 0) return { ...n, say: 'fork() made a child. Now there are two. Who runs next?' }
    if (s.w.kid === 'zombie' && w.kid === 'gone') return { ...n, say: 'The parent asked, got exit code 0, and the kernel wiped the line. The zombie is gone.' }
    return { ...n, say: 'The parent is busy with something else.' }
  },
  view: ({ w, killed }) => {
    const p = parentSteps(w.asks), z = w.kid === 'zombie'
    return place('p', 24, 42, 'app', 'you', 'Shell', '', w.parent === 'gone' ? 'dim' : '') + place('k', 76, 42, 'box', 'dns', 'Child', '', canKid(w) ? '' : 'dim')
      + list('pl', 24, 86, 36, 'you', w.parent === 'gone' ? p.map((x) => [x, 'done']) : ops([...p], w.pc, w.parent === 'sleeping'))
      + list('kl', 76, 86, 36, 'dns', w.kid === 'none' ? kidSteps.map((x) => [x, 'off']) : ops([...kidSteps], w.kidPc))
      + table('ps', 50, 252, 90, killed && w.kid === 'zombie' ? 'After kill -9 101, ps still shows' : 'What ps shows', ['PID', 'Program', 'State'], [
        w.parent === 'gone' ? [['–', 'mid'], 'ended', ''] : [['100', 'you'], ['shell', 'you'], [w.parent === 'sleeping' ? 'S, sleeping' : 'R, running', 'you']],
        ...(w.kid === 'running' ? [[['101', 'dns'], ['child', 'dns'], ['R, running', 'dns']] as [string, 'dns'][]] : z ? [[['101', 'bad'], ['child', 'bad'], ['Z, zombie', 'bad']] as [string, 'bad'][]] : []),
      ])
  },
}
export const mount = play(ui)
