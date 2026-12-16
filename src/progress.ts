/** Which lessons of a course are done, remembered on this device only. */
const key = (course: string) => `${course}:done`
export function readDone(course: string): Set<string> {
  try { return new Set(JSON.parse(localStorage.getItem(key(course)) ?? '[]') as string[]) } catch { return new Set() }
}
export function saveDone(course: string, done: Set<string>) {
  try { localStorage.setItem(key(course), JSON.stringify([...done])) } catch { /* private mode: progress just isn't remembered */ }
}
