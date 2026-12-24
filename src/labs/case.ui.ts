/** The picture for a case: the suspects in a row, and a terminal. Used by outage.ui.ts and slow.ui.ts. */
import { answer, canAnswer, canRun, fresh, GOAL, MAX, next, now, run, type Kit, type World } from './case'
import type { State, Ui } from './play'
import { cube, esc, note, place, put } from './scene'

export interface S extends State { w: World }
export const caseUi = (kit: Kit, text: { first: string; site: string; proof: string }): Ui<S> => {
  const name = (id: string) => kit.faults.find((f) => f.id === id)!.text
  return {
    h: 292,
    start: () => ({ w: fresh(), say: text.first }),
    keys: ({ w }) => (w.answer === null ? [
      ...kit.commands.map((c) => ({ id: `c-${c.id}`, text: c.text, tone: 'quiet' as const, off: !canRun(w, c.id) })),
      ...kit.faults.map((f) => ({ id: `f-${f.id}`, group: 'What’s wrong?', text: f.text, off: !canAnswer(w) })),
    ] : [{ id: 'next', text: w.streak >= GOAL ? 'More cases' : 'Next case' }]),
    act: ({ w }, id) => {
      if (id === 'next') { const n = next(w.streak >= GOAL ? { ...w, streak: 0 } : w); return { w: n, say: text.first } }
      if (id.startsWith('c-')) { const n = run(w, id.slice(2)), left = MAX - n.used.length; return { w: n, say: left ? 'What does it tell you? One command left, or name it now.' : 'That was your second command. What’s wrong?' } }
      const a = id.slice(2), n = answer(kit, w, a), c = now(kit, w)
      if (n.streak >= GOAL) return { w: n, say: '', won: `${c.why} ${text.proof}` }
      return { w: n, say: a === c.fault ? `Right. ${c.why}` : `It isn’t ${a === 'none' ? 'nothing' : `the ${name(a) === 'CPU' ? 'CPU' : name(a).toLowerCase()}`}. ${c.why} Back to zero.` }
    },
    view: ({ w }) => {
      const c = now(kit, w), x = (i: number) => 14 + i * 24
      const out = w.used.map((u) => `<b>$ ${esc(kit.commands.find((k) => k.id === u)!.run)}</b>${esc(c.prints[u]!)}`).join('\n\n')
      return kit.faults.map((f, i) => place(`f${i}`, x(i), 42, f.icon, w.answer !== null && f.id === c.fault ? (f.id === 'none' ? 'lock' : 'bad') : 'mid', f.text, '', w.answer !== null && f.id !== c.fault ? 'dim' : '')).join('')
        + put('term', 50, 92, `<pre>${out || esc(text.site)}</pre>`, 'term top', 91)
        + note('st', 34, 274, `${w.streak} of ${GOAL} right`, 'strong') + Array.from({ length: GOAL }, (_, i) => cube(`s${i}`, 56 + i * 7, 274, '', i < w.streak ? 'srv' : 'mid', `xs${i < w.streak ? '' : ' ghost'}`)).join('')
    },
  }
}
