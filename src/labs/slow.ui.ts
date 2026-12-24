import { SLOW } from './case'
import { caseUi } from './case.ui'
import { play } from './play'
export const ui = caseUi(SLOW, { first: 'A server with 4 cores is slow. Two commands, then you have to name what it’s short of.', site: '“The server is slow!”', proof: 'Three in a row, and you never opened a log. Look for a queue at each resource, and let the numbers point.' })
export const mount = play(ui)
