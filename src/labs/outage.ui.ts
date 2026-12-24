import { OUTAGE } from './case'
import { caseUi } from './case.ui'
import { play } from './play'
export const ui = caseUi(OUTAGE, { first: 'shop.example is down. Two commands, then you have to name what’s broken.', site: '“The site is down!”', proof: 'Three in a row. The error tells you how far the request got, and that alone points to the layer.' })
export const mount = play(ui)
