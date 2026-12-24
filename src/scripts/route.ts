/** Which lessons you're walking through: all of them, or the short route for an interview soon. */
const KEY = 'learn:route'
export const onShort = () => { try { return localStorage.getItem(KEY) === 'short' } catch { return false } }
export const setShort = (on: boolean) => { try { localStorage.setItem(KEY, on ? 'short' : 'all') } catch { /* private mode */ } }
