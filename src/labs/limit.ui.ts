import { ask, exitCode, fresh, MACHINE, OTHERS, type World } from './limit'
import { play, type State, type Ui } from './play'
import { chip, meter, note, place } from './scene'

interface S extends State { w: World }
const gb = (mb: number) => `${Math.round((mb / 1024) * 10) / 10} GB`, begin = (limit: number, say: string): S => ({ w: fresh(limit), say })

export const ui: Ui<S> = {
  h: 276,
  start: () => begin(2048, 'The container may use 2 GB. The machine has 16. Let the program ask for memory.'),
  dials: ({ w }) => [{ id: 'limit', label: 'Limit of the container', min: 512, max: 4096, step: 256, value: w.limit, text: gb(w.limit) }],
  keys: ({ w }) => [{ id: 'ask', text: 'Ask for 256 MB more', off: w.dead }, { id: 'reset', text: 'Start again', tone: 'quiet', off: w.used === 128 && !w.dead }],
  act: ({ w }, id, v) => {
    if (id === 'limit') return begin(v!, `A new container with a limit of ${gb(v!)}. The machine stays the same.`)
    if (id === 'reset') return begin(w.limit, 'A new container, and the same program inside.')
    const n = ask(w, 256), free = MACHINE - OTHERS - w.used
    if (n.dead) return { w: n, say: '', won: `Exit code ${exitCode(9)}, with ${gb(free)} still free on the machine. The limit belongs to the container, and the kernel enforces it with signal 9, which no program can catch. 128 + 9 is 137.` }
    return { w: n, say: `It got them: ${n.used} MB now, and ${n.limit - n.used} MB to go before the limit.${n.limit - n.used < 256 ? ' The next one won’t fit.' : ''}` }
  },
  view: ({ w }) => place('p', 20, 54, 'app', w.dead ? 'mid' : 'you', w.dead ? 'Killed' : 'Program', '', w.dead ? 'dim' : '') + place('k', 80, 54, 'shield', 'dns', 'Kernel', 'keeps count')
    + (w.dead ? chip('kill', 50, 24, 'SIGKILL', 'bad') + chip('code', 50, 72, 'exit 137', 'bad', 'big') : chip('ok', 50, 46, w.used === 128 ? 'May I have more?' : 'More, please', 'you'))
    + meter('c', 50, 126, 91, w.dead ? 1 : w.used / w.limit, w.dead || w.used / w.limit > 0.85 ? 'bad' : 'you', 'The container', `${w.used} MB of ${gb(w.limit)}`)
    + meter('m', 50, 190, 91, (OTHERS + w.used) / MACHINE, 'srv', 'The machine', `${gb(MACHINE - OTHERS - w.used)} of 16 GB free`)
    + note('n', 50, 254, 'Other programs use 3 GB of the machine'),
}
export const mount = play(ui)
