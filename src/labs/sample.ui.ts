import { key, type Lab } from './kit'
import { chances, pick, SCORES, TOKENS, topP } from './sample'

/** Never writes 0% for something that can still happen. */
export const percent = (x: number) => (x === 0 ? '0' : x < 0.001 ? `${(x * 100).toPrecision(1)}%` : `${(x * 100).toFixed(1)}%`)

export function mount({ $, all, say, win, clear }: Lab) {
  const temp = $<HTMLInputElement>('[data-t]'), top = $<HTMLInputElement>('[data-p]'), rows = [...$('[data-rows]').children] as HTMLElement[]
  const before = [...$('[data-before]').children] as HTMLElement[], after = [...$('[data-after-cut]').children] as HTMLElement[], TONE = ['srv', 'dns', 'you']
  let counts = [0, 0, 0], darts: number[] = [], won = false

  const now = () => { const a = chances(SCORES, +temp.value), p = +top.value / 100; return { a, b: p >= 1 ? a : topP(a, p), p } }
  const draw = () => {
    const { a, b, p } = now(), n = counts.reduce((x, y) => x + y, 0)
    a.forEach((x, i) => { before[i]!.style.flexGrow = String(x); before[i]!.classList.toggle('cutoff', !b[i]); after[i]!.style.flexGrow = String(b[i]); after[i]!.hidden = !b[i] })
    let from = 0, to = 0
    $('[data-fan]').innerHTML = a.map((x, i) => { const y = b[i]!, d = y ? `<path class="k-${TONE[i]}" d="M${from * 100} 0H${(from + x) * 100}L${(to + y) * 100} 100H${to * 100}z"/>` : ''; from += x; to += y; return d }).join('')
    const tp = $('[data-tp]'); tp.style.left = `${p * 100}%`; tp.style.setProperty('--shift', `${-p * 100}%`); tp.firstElementChild!.textContent = p >= 1 ? 'top-p 1, drag me' : `top-p ${p.toFixed(2)}`
    top.setAttribute('aria-valuetext', `${p.toFixed(2)}. Can be picked: ${TOKENS.filter((_, i) => b[i]).join(', ')}`)
    $('[data-temp]').textContent = (+temp.value).toFixed(1)
    rows.forEach((r, i) => { const [, c1, c2, c3] = r.children as unknown as HTMLElement[]; c1!.textContent = percent(a[i]!); c2!.textContent = b[i] ? percent(b[i]!) : 'cut'; c2!.classList.toggle('no', !b[i]); c3!.textContent = n ? `${counts[i]} of ${n}` : '0' })
    $('[data-darts]').setAttribute('d', darts.map((r) => `M${(r * 1000).toFixed(1)} 0V20`).join(''))
  }
  const turned = (what: 't' | 'p') => {
    counts = [0, 0, 0]; darts = []
    const { b, p } = now(), t = +temp.value
    if (b[2] === 0) { if (!won || $('[data-won]').hidden) { won = true; win('Top-p cut “odd” off before the draw, so it can’t come up, however often you pick. Temperature can’t do that. At 0.2 “odd” is still there, about once in 22,000 picks.', key('Pick 100 to check', () => picks(100))) } }
    else {
      clear()
      if (what === 't') say(t <= 0.3 ? `“Odd” is down to ${t <= 0.2 ? 'about one pick in 22,000' : 'about one pick in 800'}. Very rare, but not impossible.` : t < 1 ? 'Lower temperature: the favourite gets stronger, the others get rarer.' : t > 1 ? 'Higher temperature: the chances move closer together.' : 'Temperature 1 leaves the chances as they are.')
      else say(p >= 1 ? 'Top-p 1 keeps everything.' : 'The line still touches “odd”, so “odd” stays in. Everything the line touches is kept.')
    }
    draw()
  }
  const picks = (n: number) => {
    const { b } = now(); let last = 0
    if (counts.reduce((x, y) => x + y, 0) >= 5000) { counts = [0, 0, 0]; darts = [] }
    for (let i = 0; i < n; i++) { const r = Math.random(); last = pick(b, r); counts[last]!++; darts.push(r) }
    darts = darts.slice(-300)
    clear(); draw()
    const odd = counts[2]!, all = counts.reduce((x, y) => x + y, 0)
    say(n === 1 ? `The weather today is ${TOKENS[last]}. A random spot on the lower bar decides, and it landed on “${TOKENS[last]}”.` : b[2] ? `“Odd” came up ${odd} ${odd === 1 ? 'time' : 'times'} in ${all}.${odd ? ' Not impossible.' : ' It still could.'}` : `${all} picks, and no “odd”. It isn’t on the lower bar any more.`)
  }
  temp.addEventListener('input', () => turned('t'))
  top.addEventListener('input', () => turned('p'))
  all('[data-pick]').forEach((b) => b.addEventListener('click', () => picks(+b.dataset.pick!)))
  $('[data-reset]').addEventListener('click', () => { temp.value = '1'; top.value = '100'; won = false; counts = [0, 0, 0]; darts = []; clear(); draw(); say('Right now “odd” gets picked about 9 times in 100.') })
  draw()
}
