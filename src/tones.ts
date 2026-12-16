/** Colour = who is talking. The same in every lesson. */
export type Tone = 'you' | 'dns' | 'srv' | 'lock' | 'bad' | 'mid'
export const FG: Record<Tone, string> = {
  you: 'var(--you)',
  dns: 'var(--dns)',
  srv: 'var(--srv)',
  lock: 'var(--lock)',
  bad: 'var(--bad)',
  mid: 'var(--mid)',
}
