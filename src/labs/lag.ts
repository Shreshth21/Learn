/** A main server, a copy that follows a little later, and a page you can reload. */
export interface World { own: boolean; main: number; copy: number; /** Comments on their way to the copy. */ way: number; page: number | null }
export const fresh = (own: boolean): World => ({ own, main: 2, copy: 2, way: 0, page: null })
export const post = (w: World): World => ({ ...w, main: w.main + 1, way: w.way + 1 })
export const arrive = (w: World): World => ({ ...w, copy: w.copy + w.way, way: 0 })
export const reload = (w: World): World => ({ ...w, page: w.own ? w.main : w.copy })
export const missing = (w: World) => (w.page === null ? 0 : w.main - w.page)
