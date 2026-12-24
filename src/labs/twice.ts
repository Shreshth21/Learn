/** The same fact in one messy table, or split over two. */
export type City = 'Pune' | 'Delhi'
export interface World { split: boolean; /** Messy: the city of each order row. */ rows: City[]; /** Split: one city per customer. */ own: Record<'Asha' | 'Ravi', City> }
export const WHO = ['Asha', 'Asha', 'Ravi'] as const
export const fresh = (split: boolean): World => ({ split, rows: ['Pune', 'Pune', 'Delhi'], own: { Asha: 'Pune', Ravi: 'Delhi' } })
const other = (c: City): City => (c === 'Pune' ? 'Delhi' : 'Pune')
export const editRow = (w: World, i: number): World => ({ ...w, rows: w.rows.map((c, j) => (j === i ? other(c) : c)) })
export const editOwn = (w: World, who: 'Asha' | 'Ravi'): World => ({ ...w, own: { ...w.own, [who]: other(w.own[who]) } })
/** Every city the database gives for one person. More than one is a contradiction. */
export const cities = (w: World, who: string): City[] => [...new Set(w.split ? [w.own[who as 'Asha']] : w.rows.filter((_, i) => WHO[i] === who))]
