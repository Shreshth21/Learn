/**
 * After the build, turns every lesson page into search entries, one per section and one per "Check yourself" question,
 * and writes them to dist/<course>/search.json. Reading the finished HTML means diagram labels are searchable too.
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { parse } from 'node-html-parser'

const clean = (s) => s.replace(/\s+/g, ' ').trim()
/** Text with a space between elements, so "SYN" and "Can you hear me?" don't run together. */
const textOf = (el) => {
  const out = []
  const walk = (n) => {
    if (n.nodeType === 3) out.push(n.text)
    else if (!['script', 'style'].includes(n.rawTagName)) {
      const block = !['strong', 'em', 'a', 'code', 'span'].includes(n.rawTagName)
      if (block) out.push(' ')
      n.childNodes.forEach(walk)
      if (block) out.push(' ')
    }
  }
  walk(el)
  return clean(out.join(''))
}

export function entriesOf(html, id) {
  const main = parse(html).querySelector('main')
  const lesson = clean(main.querySelector('h1').text)
  const entries = []
  let cur = { id: `${id}#`, lesson, heading: '', text: '' }
  const push = () => { if (cur.text || !cur.heading) entries.push({ ...cur, text: clean(cur.text) }) }
  for (const el of main.childNodes) {
    if (el.nodeType !== 1 || el.rawTagName === 'h1' || ['src', 'next', 'about', 'sectag', 'score', 'lab'].some((c) => el.classList.contains(c))) continue
    if (/^h[23]$/.test(el.rawTagName)) {
      push()
      cur = { id: `${id}#${el.getAttribute('id')}`, lesson, heading: clean(el.text), text: '' }
    } else if (el.rawTagName === 'details') {
      entries.push({ id: `${id}#${el.getAttribute('id')}`, lesson, heading: clean(el.querySelector('summary').text), text: textOf(el.querySelector('[data-answer]')), question: true })
    } else cur.text += ' ' + textOf(el)
  }
  push()
  return entries.filter((e) => e.text)
}

export default function searchIndex() {
  return {
    name: 'search-index',
    hooks: {
      'astro:build:done': ({ dir, logger }) => {
        for (const course of readdirSync('src/content')) {
          const base = fileURLToPath(new URL(`./${course}/`, dir))
          const all = readdirSync(base).filter((f) => f.endsWith('.html')).flatMap((f) => entriesOf(readFileSync(base + f, 'utf8'), f.replace('.html', '')))
          writeFileSync(base + 'search.json', JSON.stringify(all))
          logger.info(`${course}: ${all.length} search entries`)
        }
      },
    },
  }
}
