import { ask, foreign, LONGEST, ME, ORDERS, PIECES, typed, type Piece } from './inject'
import { play, type State, type Ui } from './play'
import { chip, esc, put, table } from './scene'

interface S extends State { parts: Piece[]; glued: boolean }
const NAMES: Record<Piece, string> = { paid: 'paid', quote: '\'  a quote', or: 'OR 1=1', dash: '--  a comment' }

const look = (parts: Piece[], glued: boolean): S => {
  const s = { parts, glued }, rows = ask(parts, glued), text = typed(parts), others = foreign(rows)
  if (!parts.length) return { ...s, say: glued ? 'The box is empty. Whatever you type goes between the two quotes at the end.' : 'The query is fixed now, with a $1 for the value. What you type is sent next to it.' }
  if (others.length) return { ...s, say: '', won: 'Your quote ended the text early. From there on, the database took your words for commands: “or one equals one” fits every order, and the two dashes hide the leftover quote. Nobody broke in. The server asked for it.', after: ['apart', 'Now send the value separately'] }
  if (!glued) return { ...s, say: rows!.length ? 'Your two paid orders, as it should be.' : `0 orders. There’s no status called “${text}”, quotes and all. It’s only a text now, whatever you type.` }
  if (rows === null) return { ...s, say: `Error: the database can’t read this. ${(text.match(/'/g) ?? []).length % 2 && !text.includes('--') ? 'Your quote closed the text, so the one at the end has no partner now.' : 'The parts don’t make sense in this order.'}` }
  if (rows.length) return { ...s, say: text.includes('--') ? 'Two of your own. The dashes hide everything after them, also the last quote. So now you can add things without an error.' : 'Your two paid orders. That’s how it was meant.' }
  return { ...s, say: `0 orders. The database looks for a status called “${text.replaceAll('\'\'', '\'')}”. All of it is still inside the quotes, so it’s just a text.` }
}

export const ui: Ui<S> = {
  h: 322,
  start: () => ({ parts: [], glued: true, say: 'You’re Asha, and you can only see your own orders. The search box glues what you type into the query.' }),
  keys: ({ parts, glued }) => [
    ...(Object.keys(PIECES) as Piece[]).map((p) => ({ id: p, text: NAMES[p], off: parts.length >= LONGEST })), { id: 'clear', text: 'Empty the box', tone: 'quiet' as const, off: !parts.length },
    { id: 'glue', group: 'How the value gets there', text: 'Glued into the query', on: glued }, { id: 'apart', group: 'How the value gets there', text: 'Sent separately', on: !glued },
  ],
  act: ({ parts, glued }, id) => (id === 'clear' ? look([], glued) : id === 'glue' ? look(parts, true) : id === 'apart' ? look(parts, false) : look([...parts, id as Piece], glued)),
  view: ({ parts, glued }) => {
    const text = esc(typed(parts)), rows = ask(parts, glued), bad = foreign(rows).length > 0
    return put('sql', 50, 6, `<pre>SELECT * FROM orders\nWHERE owner = '${ME}'\n  AND status = ${glued ? `'<b>${text}</b>'` : `$1\n<b>$1</b>: ${text ? `<b>${text}</b>` : 'empty'}`}</pre>`, 'sql top', 94)
      + table('t', 50, 120, 94, 'All orders. In colour: what the page shows you', ['Order', 'Owner', 'Status'], ORDERS.map((r) => { const on = rows?.includes(r), tone = on ? (r.owner === ME ? 'srv' as const : 'bad' as const) : ''; return [[r.id, tone], [r.owner === ME ? 'Asha (you)' : r.owner === 'ravi' ? 'Ravi' : 'Meera', tone], [r.status, tone]] }))
      + (rows === null ? chip('e', 80, 30, 'syntax error', 'bad') : parts.length ? chip('e', 80, 30, `${rows.length} ${rows.length === 1 ? 'order' : 'orders'}`, bad ? 'bad' : 'srv') : '')
  },
}
export const mount = play(ui)
