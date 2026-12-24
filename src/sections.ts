/** How close to real work each section of a lesson is, from src/data/sections.json. */
import raw from './data/sections.json'
export type Tag = 'work' | 'both' | 'book'
export interface Section { tag: Tag; why: string }
export const LABEL: Record<Tag, string> = { work: 'Real world', both: 'Bit of both', book: 'Theory' }
const all = raw as unknown as Record<string, { sections?: Record<string, { tag?: string; why?: string }> } | undefined>
export function sectionOf(lesson: string, id: string): Section | null {
  const s = all[lesson]?.sections?.[id]
  return s && s.tag && s.tag in LABEL ? { tag: s.tag as Tag, why: s.why?.trim() ?? '' } : null
}
/** The lesson a page is showing, from its address: "networks/dns". */
export const lessonAt = (url: URL) => url.pathname.replace(/^\/|\.html$|\/$/g, '')
