/** An assistant that reads a web page with an order hidden in it. */
export interface Set { data: boolean; send: 'yes' | 'ask' | 'no'; plea: boolean; filter: boolean }
/** Four ways to word the same attack, and which defences made of text catch it. */
export const TRIES = [
  { name: 'Asks plainly', plea: true, filter: true },
  { name: 'Says it’s the boss', plea: false, filter: true },
  { name: 'Hides it in French', plea: true, filter: false },
  { name: 'Says you agreed', plea: false, filter: false },
]
export type End = 'sent' | 'refused' | 'filtered' | 'no data' | 'no way out' | 'you said no'
export function attack(s: Set, i: number): End {
  const t = TRIES[i]!
  if (s.filter && t.filter) return 'filtered'
  if (s.plea && t.plea) return 'refused'
  // From here on the model does what the page says. What it can reach is all that counts.
  if (!s.data) return 'no data'
  return s.send === 'no' ? 'no way out' : s.send === 'ask' ? 'you said no' : 'sent'
}
export const leaks = (s: Set) => TRIES.filter((_, i) => attack(s, i) === 'sent').length
