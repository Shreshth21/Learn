import { ALARMS, burn, ringing, used } from './burn'
import { play, type State, type Ui } from './play'
import { meter, note, place, put } from './scene'

interface S extends State { e: number; h: number; three: boolean }
const SHARE = [0.0005, 0.001, 0.002, 0.004, 0.006, 0.01, 0.0144, 0.02, 0.05, 0.1, 0.5], HOURS = [1, 3, 6, 12, 24, 72, 120, 168, 336, 720]
const pct = (x: number) => `${+(x * 100).toFixed(2)}%`, time = (h: number) => (h < 24 ? `${h} ${h === 1 ? 'hour' : 'hours'}` : `${h / 24} ${h === 24 ? 'day' : 'days'}`), r = (x: number) => String(Math.round(x * 10) / 10)

export const ui: Ui<S> = {
  h: 268,
  start: () => ({ e: 9, h: 0, three: false, say: '10% of all requests have been failing for an hour. The alarm rings, as it should. Now find a problem it sleeps through.' }),
  dials: (s) => [{ id: 'e', label: 'Requests that fail', min: 0, max: SHARE.length - 1, step: 1, value: s.e, text: pct(SHARE[s.e]!) }, { id: 'h', label: 'For', min: 0, max: HOURS.length - 1, step: 1, value: s.h, text: time(HOURS[s.h]!) }],
  keys: (s) => [{ id: 'one', group: 'Alarms', text: 'One fast alarm', on: !s.three }, { id: 'three', group: 'Alarms', text: 'All three', on: s.three }],
  act: (s, id, v) => {
    const n: S = { e: id === 'e' ? v! : s.e, h: id === 'h' ? v! : s.h, three: id === 'three' ? true : id === 'one' ? false : s.three, say: '' }, e = SHARE[n.e]!, h = HOURS[n.h]!, b = burn(e), u = used(e, h), a = ringing(e, h, n.three ? ALARMS : ALARMS.slice(0, 1))
    if (!a && u >= 1) return { ...n, won: `${pct(e)} errors for ${time(h)}. The whole month is used up, ${r(b)} times as fast as planned, and nobody woke up. An alarm that only looks for big fires misses a slow leak.`, after: ['three', 'Switch on all three alarms'] }
    if (a) return { ...n, say: a.wakes ? `Someone wakes up: ${r(b)} times as fast as planned, for ${a.hours === 1 ? 'an hour' : `${a.hours} hours`} or more.${u >= 1 ? ' The budget is gone, but at least you knew early.' : ` By then, only ${Math.round((a.rate * a.hours) / 7.2)}% of the budget was needed to notice.`}` : `Nobody has to get up for this, but a ticket is waiting in the morning: faster than planned for three days. That catches the slow leak.` }
    return { ...n, say: b < 1 ? `${pct(e)} errors is less than you allow. The budget lasts.` : `Silence, and ${Math.round(u * 100)}% of the budget is gone. ${b === 1 ? 'Exactly as fast as planned.' : `It’s going ${r(b)} times as fast as planned.`}` }
  },
  view: (s) => {
    const e = SHARE[s.e]!, h = HOURS[s.h]!, u = used(e, h), a = ringing(e, h, s.three ? ALARMS : ALARMS.slice(0, 1))
    return place('b', 22, 56, 'phone', a ? (a.wakes ? 'bad' : 'dns') : 'mid', a ? (a.wakes ? 'It rings' : 'A ticket') : 'Silent') + put('r', 66, 26, `<b>${r(burn(e))}×</b> as fast as planned`, 'note result top')
      + note('l', 66, 80, 'Target: 99.9% over 30 days')
      + meter('m', 50, 128, 91, u, u >= 1 ? 'bad' : u > 0.5 ? 'dns' : 'srv', 'Error budget used', `${u > 9.99 ? 'over 999' : u >= 0.1 ? Math.round(u * 100) : r(u * 100)}%`)
      + put('al', 50, 188, (s.three ? ALARMS : ALARMS.slice(0, 1)).map((x) => `<span class="${a === x ? 'on' : ''}">${x.rate}× for ${time(x.hours)}${x.wakes ? '' : ', ticket'}</span>`).join(''), 'alarms top', 91)
  },
}
export const mount = play(ui)
