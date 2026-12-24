import { key, type Lab } from './kit'
import { canRun, fresh, nextOp, over, program, step, type Op, type Race, type Who } from './race'

export function mount({ root, $, all, say, win, clear, calm }: Lab) {
  const stage = $('.rx'), count = $('[data-count]'), runs = all<HTMLButtonElement>('[data-run]'), ths = all('[data-th]'), reset = $<HTMLButtonElement>('[data-reset]')
  const NAME = ['A', 'B'] as const, own = ths.map((t) => t.querySelector<HTMLElement>('[data-own]')!)
  let s: Race = fresh(false)

  const draw = () => {
    count.textContent = String(s.count)
    count.parentElement!.classList.toggle('wrong', over(s) && s.count !== 7)
    ths.forEach((el, w) => {
      const t = s.threads[w as Who], ops = program(s.locked)
      el.classList.toggle('asleep', t.asleep)
      own[w]!.textContent = t.has === null ? '–' : String(t.has); own[w]!.classList.toggle('full', t.has !== null)
      el.querySelectorAll<HTMLElement>('[data-op]').forEach((li) => {
        const i = ops.indexOf(li.dataset.op as Op)
        li.hidden = i < 0
        li.className = i < t.pc ? 'done' : t.asleep && i === t.pc ? 'wait' : i === t.pc ? 'next' : ''
        if (li.dataset.op === 'lock') li.textContent = t.asleep ? 'asleep' : 'lock'
        if (i === t.pc) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current')
      })
    })
    $('[data-lk]').hidden = !s.locked
    $('[data-owner]').textContent = s.owner === null ? 'Lock: free' : `${NAME[s.owner]} has the lock`
    runs.forEach((b, w) => { b.disabled = !canRun(s, w as Who); b.textContent = s.threads[w]!.asleep ? `${NAME[w]} is asleep` : nextOp(s, w as Who) ? `Run ${NAME[w]}` : `${NAME[w]} is done` })
    $('[data-ran]').replaceChildren(...s.moves.map((m) => { const li = document.createElement('li'), op = document.createElement('small'); li.className = m.who ? 'k-dns' : 'k-you'; op.textContent = m.blocked ? 'waits' : m.op; li.append(NAME[m.who], op); return li }))
    reset.disabled = !s.moves.length
  }
  /** The number travels between memory and the thread that reads or writes it. */
  const hop = (from: HTMLElement, to: HTMLElement, text: string, tone: string) => {
    if (calm) return
    const o = stage.getBoundingClientRect(), a = from.getBoundingClientRect(), b = to.getBoundingClientRect(), el = document.createElement('i')
    el.className = 'hopper'; el.textContent = text; el.style.background = `var(--${tone})`
    stage.append(el)
    const at = (r: DOMRect) => `translate(${r.left + r.width / 2 - o.left - 17}px, ${r.top + r.height / 2 - o.top - 16}px)`
    el.animate([{ transform: at(a) }, { transform: at(b) }], { duration: 380, easing: 'cubic-bezier(.77,0,.175,1)' }).onfinish = () => el.remove()
  }
  const run = (w: Who) => {
    if (!canRun(s, w)) return
    const before = s, op = nextOp(s, w)!, me = NAME[w], other = NAME[1 - w]!, had = s.threads[w].has
    s = step(s, w)
    draw()
    const tone = w ? 'dns' : 'you'
    if (op === 'read') { hop(count, own[w]!, String(s.count), tone); const t = s.threads[1 - w]!; say(`${me} read ${s.count} and keeps its own copy.${t.has !== null && nextOp(before, (1 - w) as Who) && !s.locked && t.has !== s.count ? ` But ${other} is about to write ${t.has}.` : t.has === s.count && nextOp(s, (1 - w) as Who) ? ` So did ${other}.` : ''}`) }
    if (op === 'add') say(`${me} added 1 to its own copy. That’s ${s.threads[w].has} now. The count in memory is still ${s.count}.`)
    if (op === 'write') { hop(own[w]!, count, String(had), tone); say(before.count === had && !s.locked ? `${me} wrote ${had} over a ${had}. The count didn’t move.` : `${me} wrote ${had}. The count in memory is ${s.count}.`) }
    if (op === 'lock') say(s.threads[w].asleep ? `${me} found the lock taken, so it sleeps. You can’t run it until ${other} unlocks.` : `${me} has the lock. Now try to run ${other} in the middle of it.`)
    if (op === 'unlock') say(s.owner === null ? `${me} let go of the lock.` : `${me} let go of the lock. ${NAME[s.owner]} woke up and has it now.`)
    if (over(s)) finish()
    else if (document.activeElement === document.body || runs[w]!.disabled) runs[1 - w]!.focus({ preventScroll: true })
  }
  const finish = () => {
    if (!s.locked && s.count === 6) win('Both threads read the count before the other had written, so one write wiped out the other. Two adds, one counted. You could have picked 20 different orders here, and only 2 of them give 7.', key('Now try it with a lock', () => lock(true)))
    else if (s.locked) say('It ended at 7. With the lock on, every order you can pick ends at 7: nobody gets in between a read and its write.')
    else say('It ended at 7, because one thread finished before the other began. Start over, and switch in the middle this time.')
    reset.focus({ preventScroll: true })
  }
  const restart = (locked = s.locked) => { s = fresh(locked); clear(); draw() }
  const lock = (on: boolean) => { restart(on); all('[data-locked]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.locked === String(+on)))); say(on ? 'Each thread now has to take the lock first. Try to lose an update again.' : 'The lock is off. Pick who runs first.'); if (document.activeElement === document.body) runs[0]!.focus({ preventScroll: true }) }

  runs.forEach((b, w) => b.addEventListener('click', () => run(w as Who)))
  all('[data-locked]').forEach((b) => b.addEventListener('click', () => lock(b.dataset.locked === '1')))
  reset.addEventListener('click', () => { restart(); say('Run a thread. It does one step, then stops and waits for you.'); runs[0]!.focus({ preventScroll: true }) })
  root.addEventListener('keydown', (e) => { if (e.metaKey || e.ctrlKey || e.altKey) return; const w = ['a', 'b'].indexOf(e.key.toLowerCase()); if (w >= 0) run(w as Who) })
  draw()
}
