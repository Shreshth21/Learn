/** Which lessons are done, remembered on this device only. */
const KEY = 'networks:done'
export function readDone(): Set<string> {
  try { return new Set(JSON.parse(localStorage.getItem(KEY) ?? '[]') as string[]) } catch { return new Set() }
}
export function saveDone(done: Set<string>) {
  try { localStorage.setItem(KEY, JSON.stringify([...done])) } catch { /* private mode: progress just isn't remembered */ }
}
