/**
 * The pieces a lab's picture is made of. They return text, so the build can draw the first picture and the browser the next ones with the same code.
 * Every piece has a key. If a piece with the same key turns up somewhere else in the next picture, it slides there.
 * x is a percentage of the width, y is in pixels from the top.
 */
import { box, onLeft } from '../draw/iso'

export type Tone = 'you' | 'dns' | 'srv' | 'lock' | 'bad' | 'mid'
export interface Key { id: string; text: string; tone?: 'you' | 'dns' | 'quiet'; off?: boolean; /** Buttons with the same group become a choice. */ group?: string; on?: boolean }
export interface Dial { id: string; label: string; min: number; max: number; step: number; value: number; text: string }

export const esc = (t: string | number) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;')
export const put = (k: string, x: number, y: number, html: string, cls = '', w?: number) => `<div class="it ${cls}" data-k="${k}" style="--x:${x};--y:${y}${w ? `;width:${w}%` : ''}">${html}</div>`
export const icon = (name: string, tone: Tone) => `<svg class="iso ${tone}" viewBox="-34 -34 68 60" aria-hidden="true"><use href="#lab-${name}"/></svg>`
/** A machine, a program or a store, with its name underneath. */
export const place = (k: string, x: number, y: number, name: string, tone: Tone, label: string, sub = '', cls = '') => put(k, x, y, `${icon(name, tone)}<b>${esc(label)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}`, `place ${cls}`)
/** A label with a side, like the ones in the walks. */
export const chip = (k: string, x: number, y: number, text: string | number, tone: Tone, cls = '') => put(k, x, y, esc(text), `chip k-${tone} ${cls}`)
export const note = (k: string, x: number, y: number, text: string, cls = '', w?: number) => put(k, x, y, esc(text), `note ${cls}`, w)
/** A block with up to three characters on it. */
export const cube = (k: string, x: number, y: number, text: string | number, tone: Tone, cls = '') => {
  const t = String(text), size = t.length > 2 ? 1.05 : t.length > 1 ? 1.45 : 1.85
  return put(k, x, y, `<svg class="iso ${tone}" viewBox="-18.500 -21 37 42" aria-hidden="true">${box(-1, -1, -1, 2, 2, 2)}${onLeft(-1, 1, 1, `<text x="1" y="${1 + size * 0.34}" font-size="${size}" class="num">${esc(t)}</text>`)}</svg>`, `cube ${cls}`)
}
/** A track that things move along. */
export const lane = (k: string, x1: number, x2: number, y: number, cls = '') => put(k, (x1 + x2) / 2, y, '', `lane ${cls}`, x2 - x1)
/** A sunken area. */
export const pit = (k: string, x: number, y: number, w: number, h: number, label = '', cls = '') => put(k, x, y, label ? `<span>${esc(label)}</span>` : '', `pit top ${cls}`, w).replace('style="', `style="--ph:${h};`)
export type Op = [string, ('done' | 'next' | 'wait' | 'off' | '')?]
/** The steps of a worker. The first `at` are done and the next one is up. */
export const ops = (names: string[], at: number, wait = false): Op[] => names.map((n, i) => [n, i < at ? 'done' : i > at ? '' : wait ? 'wait' : 'next'])
export const list = (k: string, x: number, y: number, w: number, tone: Tone, rows: Op[]) => put(k, x, y, `<ol>${rows.map(([t, s = '']) => `<li class="${s}"${s === 'next' || s === 'wait' ? ' aria-current="step"' : ''}>${esc(t)}</li>`).join('')}</ol>`, `list top k-${tone}`, w)
/** A table. A cell is text, or [text, tone], or [text, tone, what pressing it does, what a screen reader says]. */
export type Cell = string | number | [string | number, (Tone | '')?, string?, string?]
export const table = (k: string, x: number, y: number, w: number, title: string, head: string[], rows: Cell[][]) => put(k, x, y, `<p>${esc(title)}</p><table><thead><tr>${head.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => { const [t, tone = '', act = '', aria = ''] = Array.isArray(c) ? c : [c]; return `<td${tone ? ` class="k-${tone} on"` : ''}>${act ? `<button type="button" data-do="${act}"${aria ? ` aria-label="${esc(aria)}"` : ''}>${esc(t)}</button>` : esc(t)}</td>` }).join('')}</tr>`).join('')}</tbody></table>`, 'table top', w)
/** Lines between places, drawn on a 100 × h canvas that stretches with the picture. */
export const wires = (h: number, rows: [number, number, number, number, string?][]) => `<div class="it wires" data-k="wires"><svg viewBox="0 0 100 ${h}" preserveAspectRatio="none" aria-hidden="true">${rows.map(([a, b, c, d, cls = '']) => `<path class="${cls}" d="M${a} ${b}C${(a + c) / 2} ${b} ${(a + c) / 2} ${d} ${c} ${d}"/>`).join('')}</svg></div>`
/** A bar that fills up. */
export const meter = (k: string, x: number, y: number, w: number, share: number, tone: Tone, label = '', right = '') => put(k, x, y, `<p><b>${esc(label)}</b><span>${esc(right)}</span></p><i><u class="k-${tone}" style="transform:scaleX(${Math.max(0, Math.min(1, share)).toFixed(4)})"></u></i>`, 'meter top', w)

const button = (k: Key) => (k.group ? `<button type="button" data-do="${k.id}" aria-pressed="${!!k.on}"${k.off ? ' disabled' : ''}>${esc(k.text)}</button>` : `<button type="button" class="btn${k.tone === 'dns' ? ' amber' : k.tone === 'quiet' ? ' quiet' : ''}" data-do="${k.id}"${k.off ? ' disabled' : ''}>${esc(k.text)}</button>`)
export const keysHtml = (keys: Key[]) => {
  let out = ''
  for (let i = 0; i < keys.length; i++) {
    const g = keys[i]!.group
    if (!g) { out += button(keys[i]!); continue }
    let inner = ''
    for (; keys[i]?.group === g; i++) inner += button(keys[i]!)
    i--; out += `<span class="pair" role="group" aria-label="${esc(g)}">${inner}</span>`
  }
  return out
}
export const dialsHtml = (dials: Dial[]) => dials.map((d) => `<label class="dial" data-dial="${d.id}"><span>${esc(d.label)} <b>${esc(d.text)}</b></span><input type="range" min="${d.min}" max="${d.max}" step="${d.step}" value="${d.value}" aria-valuetext="${esc(d.text)}"/></label>`).join('')
