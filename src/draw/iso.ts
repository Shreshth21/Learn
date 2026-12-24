/**
 * Isometric drawing, done at build time. Everything on the site that looks like a model is made from these few shapes.
 * x runs down to the right, y runs down to the left, z runs up. One unit is U pixels.
 * Light comes from the left: tops are lightest (.ia), left faces are in the middle (.ib), right faces are darkest (.ic).
 * The three shades come from CSS, so a group with a tone class ("you", "srv"...) recolours everything inside it.
 */
export const U = 10
const C = 0.866 * U, S = 0.5 * U
const r = (n: number) => Math.round(n * 10) / 10
export type P3 = [number, number, number?]

/** Where a point in the model lands on the page. */
export const at = (x: number, y: number, z = 0): [number, number] => [r((x - y) * C), r((x + y) * S - z * U)]
export const pt = (x: number, y: number, z = 0) => at(x, y, z).join(' ')
export const poly = (cls: string, pts: P3[]) => `<path class="${cls}" d="M${pts.map((p) => pt(...(p as [number, number, number]))).join('L')}z"/>`
export const line = (cls: string, pts: P3[]) => `<path class="${cls}" d="M${pts.map((p) => pt(...(p as [number, number, number]))).join('L')}"/>`
export const g = (cls: string, ...inner: string[]) => `<g class="${cls}">${inner.join('')}</g>`
/** Move a finished drawing. */
export const move = (x: number, y: number, z: number, ...inner: string[]) => { const [a, b] = at(x, y, z); return `<g transform="translate(${a} ${b})">${inner.join('')}</g>` }

/** A box standing on (x, y, z), w along x, d along y, h high. */
export const box = (x: number, y: number, z: number, w: number, d: number, h: number, cls = '') =>
  (cls ? `<g class="${cls}">` : '')
  + poly('ib', [[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]])
  + poly('ic', [[x + w, y + d, z], [x + w, y, z], [x + w, y, z + h], [x + w, y + d, z + h]])
  + poly('ia', [[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]])
  + (cls ? '</g>' : '')

/** An upright cylinder with its middle at (x, y). */
export const cyl = (x: number, y: number, z: number, rad: number, h: number, cls = '') => {
  const [cx, cy] = at(x, y, z), [, ty] = at(x, y, z + h), rx = r(rad * 1.2247 * U), ry = r(rad * 0.7071 * U)
  return (cls ? `<g class="${cls}">` : '')
    + `<path class="ib" d="M${r(cx - rx)} ${ty}V${cy}A${rx} ${ry} 0 0 0 ${r(cx + rx)} ${cy}V${ty}z"/>`
    + `<path class="ic" d="M${r(cx + rx * 0.3)} ${ty}V${r(cy + ry * 0.95)}A${rx} ${ry} 0 0 0 ${r(cx + rx)} ${cy}V${ty}z"/>`
    + `<ellipse class="ia" cx="${cx}" cy="${ty}" rx="${rx}" ry="${ry}"/>` + (cls ? '</g>' : '')
}

const m = (a: number, b: number, c: number, d: number, p: [number, number], inner: string) => `<g transform="matrix(${[a, b, c, d].map((n) => Math.round(n * 1000) / 1000).join(' ')} ${p[0]} ${p[1]})">${inner}</g>`
/** Flat art on a face, in model units. top: right = x, down = y. left: right = x, down = down. right: right = towards the back, down = down. */
export const onTop = (x: number, y: number, z: number, inner: string) => m(C, S, -C, S, at(x, y, z), inner)
export const onLeft = (x: number, y: number, z: number, inner: string) => m(C, S, 0, U, at(x, y, z), inner)
export const onRight = (x: number, y: number, z: number, inner: string) => m(C, -S, 0, U, at(x, y, z), inner)

export const rect = (x: number, y: number, w: number, h: number, cls: string, rx = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}"${rx ? ` rx="${rx}"` : ''} class="${cls}"/>`
export const dot = (x: number, y: number, rad: number, cls: string) => `<circle cx="${x}" cy="${y}" r="${rad}" class="${cls}"/>`
export const word = (x: number, y: number, size: number, text: string, cls = 'it') => `<text x="${x}" y="${y}" font-size="${size}" class="${cls}">${text}</text>`
/** A soft shadow on the ground, cast to the right. */
export const shade = (x: number, y: number, w: number, d: number, long = 1.6) => poly('is', [[x + 0.2, y + d], [x + w, y + d], [x + w + long, y + d - 0.3], [x + w + long, y - 0.2 + long * 0.3], [x + w, y]])
