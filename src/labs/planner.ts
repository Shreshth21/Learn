/** What two plans would cost, with PostgreSQL's own formula and default settings, for the table in the lesson: a million rows on 7,353 pages. */
export const ROWS = 1e6, PAGES = 7353, INDEX_PAGES = 2745
const RANDOM = 4, SEQ = 1, TUPLE = 0.01, INDEX_TUPLE = 0.005, OPERATOR = 0.0025
export const scan = () => PAGES * SEQ + ROWS * (TUPLE + OPERATOR)
/** The number of different pages you hit when you pick n rows that lie anywhere (Mackert and Lohman). */
export const pages = (n: number) => Math.min((2 * PAGES * n) / (2 * PAGES + n), PAGES)
export function index(n: number, sorted: boolean): number {
  const own = Math.max(1, Math.ceil((n / ROWS) * INDEX_PAGES)) * RANDOM + n * (INDEX_TUPLE + OPERATOR)
  // In order, only the first page is a jump. The rest come one after the other.
  const near = Math.ceil((n / ROWS) * PAGES), table = sorted ? RANDOM + (near - 1) * SEQ : pages(n) * RANDOM
  return own + table + n * TUPLE
}
export const cheaper = (n: number, sorted: boolean): 'index' | 'scan' => (index(n, sorted) < scan() ? 'index' : 'scan')
/** The dial runs from one row to all of them, ten steps for each factor of ten. */
export const count = (dial: number) => Math.round(10 ** (dial / 10))
