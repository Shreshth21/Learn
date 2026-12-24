/** Renaming the column phone to mobile, while the site is running. */
export type Code = 'old' | 'both' | 'reads' | 'new'
/** What each version of the code touches. Both columns are written from "both" on, until "new". */
export const USES: Record<Code, { reads: 'phone' | 'mobile'; writes: ('phone' | 'mobile')[] }> = { old: { reads: 'phone', writes: ['phone'] }, both: { reads: 'phone', writes: ['phone', 'mobile'] }, reads: { reads: 'mobile', writes: ['phone', 'mobile'] }, new: { reads: 'mobile', writes: ['mobile'] } }
export const NEXT: Record<Code, Code | null> = { old: 'both', both: 'reads', reads: 'new', new: null }
export interface World { phone: boolean; mobile: 'none' | 'empty' | 'part' | 'full'; code: Code; error: string | null }
export const fresh = (): World => ({ phone: true, mobile: 'none', code: 'old', error: null })
export type Move = 'rename' | 'add' | 'copy' | 'release' | 'drop'
export const can = (w: World, m: Move) => w.error === null && (m === 'rename' ? w.phone && w.mobile === 'none' : m === 'add' ? w.mobile === 'none' && w.phone : m === 'copy' ? w.mobile !== 'none' && w.mobile !== 'full' && w.phone : m === 'release' ? NEXT[w.code] !== null : w.phone && w.mobile !== 'none')
export const done = (w: World) => w.error === null && !w.phone && w.mobile === 'full' && w.code === 'new'
const touches = (c: Code) => new Set([USES[c].reads, ...USES[c].writes])
export function go(w: World, m: Move): World {
  if (m === 'rename') return { ...w, phone: false, mobile: 'full', error: 'The running code asks for “phone”, and there is no such column any more. Every request fails until the next release.' }
  if (m === 'add') return { ...w, mobile: 'empty' }
  // Copied while the old code still writes only phone: whoever changes a number after that is missing.
  if (m === 'copy') return { ...w, mobile: w.code === 'old' ? 'part' : 'full' }
  if (m === 'drop') return { ...w, phone: false, error: touches(w.code).has('phone') ? 'The running code still uses “phone”. Every request fails.' : null }
  const code = NEXT[w.code]!
  if (touches(code).has('mobile') && w.mobile === 'none') return { ...w, code, error: 'The new code asks for “mobile”, and there is no such column yet.' }
  if (USES[code].reads === 'mobile' && w.mobile !== 'full') return { ...w, code, error: w.mobile === 'empty' ? 'The new code reads “mobile”, and it’s still empty for the old customers. No error message, just missing numbers.' : 'Someone changed their number after you copied, and the old code wrote it only to “phone”. The new code shows the wrong one.' }
  return { ...w, code }
}
