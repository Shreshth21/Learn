/** An error budget of 0.1% over 30 days, and the alarms that watch how fast it goes. */
export const BUDGET = 0.001, HOURS = 720
/** How many times faster than planned the budget is being used. */
export const burn = (share: number) => share / BUDGET
/** The part of the month's budget that's gone. */
export const used = (share: number, hours: number) => (burn(share) * hours) / HOURS
export interface Alarm { rate: number; hours: number; wakes: boolean }
/** The three alarms Google suggests: burn rate, over how long, and whether it wakes someone. */
export const ALARMS: Alarm[] = [{ rate: 14.4, hours: 1, wakes: true }, { rate: 6, hours: 6, wakes: true }, { rate: 1, hours: 72, wakes: false }]
export const ringing = (share: number, hours: number, alarms: Alarm[]) => alarms.find((a) => burn(share) >= a.rate - 1e-9 && hours >= a.hours) ?? null
