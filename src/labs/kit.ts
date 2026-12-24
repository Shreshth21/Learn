/** What every lab needs: load when near, say something, mark as solved. */
export interface Lab { root: HTMLElement; $: <T extends Element = HTMLElement>(q: string) => T; all: <T extends Element = HTMLElement>(q: string) => T[]; say: (text: string) => void; /** Show what was proved. Buttons go underneath. */ win: (proof: string, ...after: HTMLElement[]) => void; clear: () => void; calm: boolean }
import { LABS_KEY as KEY } from '../progress'
const solved = (): string[] => { try { return JSON.parse(localStorage.getItem(KEY) ?? '[]') } catch { return [] } }

export function whenNear(name: string, load: () => Promise<{ mount: (lab: Lab) => void }>) {
  const root = document.querySelector<HTMLElement>(`[data-lab="${name}"]`)
  if (!root) return
  new IntersectionObserver((e, o) => { if (e.some((x) => x.isIntersecting)) { o.disconnect(); void load().then((m) => m.mount(lab(root, name))) } }, { rootMargin: '700px' }).observe(root)
}
function lab(root: HTMLElement, name: string): Lab {
  const $ = <T extends Element = HTMLElement>(q: string) => root.querySelector<T>(q)!, now = $('[data-now]'), won = $('[data-won]')
  root.classList.toggle('solved', solved().includes(name))
  return {
    root, $, all: (q) => [...root.querySelectorAll<never>(q)],
    say: (t) => { if (now.textContent !== t) now.textContent = t },
    win: (proof, ...after) => {
      $('[data-proof]').textContent = proof; $('[data-after]').replaceChildren(...after); won.hidden = false
      root.classList.add('solved')
      try { localStorage.setItem(KEY, JSON.stringify([...new Set([...solved(), name])])) } catch { /* private mode */ }
    },
    clear: () => { won.hidden = true },
    calm: matchMedia('(prefers-reduced-motion: reduce)').matches,
  }
}
export const key = (text: string, on: () => void, cls = 'btn quiet') => { const b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = text; b.addEventListener('click', on); return b }
export const sleep = (ms: number) => new Promise<void>((ok) => setTimeout(ok, ms))
