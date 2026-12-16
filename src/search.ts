/**
 * Search over the lessons. Exact matches come first; "similar" ones (typos, word endings, other names for the same thing) after.
 * Putting the query in "quotes" keeps only exact matches.
 */
import MiniSearch from 'minisearch'

export interface Entry { id: string; lesson: string; heading: string; text: string; question?: boolean }
export interface Hit extends Entry { exact: boolean; words: string[] }

/** Other names for the same thing. Each line is one group. */
const SAME = [
  ['k8s', 'kubernetes'], ['ssl', 'tls', 'https'], ['lb', 'load balancer', 'balancer'], ['sse', 'server-sent events', 'event stream'],
  ['ws', 'websocket', 'websockets'], ['sg', 'security group'], ['nacl', 'network acl'], ['igw', 'internet gateway'],
  ['cert', 'certificate'], ['mesh', 'istio', 'service mesh'], ['throttling', 'rate limit', 'rate limiting'], ['proto', 'protobuf', 'protocol buffers'],
  ['auth', 'authentication', 'login'], ['latency', 'slow', 'delay'], ['packet loss', 'lost packet', 'retransmit'], ['mss', 'mtu'],
  ['domain name', 'dns'], ['handshake', 'syn'], ['encryption', 'encrypted'], ['ddos', 'syn flood'], ['hol', 'head-of-line blocking'],
  ['hls', 'dash', 'streaming video'], ['monitoring', 'metrics', 'prometheus', 'datadog'], ['http2', 'http/2'], ['http3', 'http/3', 'quic'],
  ['wal', 'write-ahead log', 'write-ahead logging'], ['mvcc', 'row version', 'multi-version'], ['2pl', 'two-phase locking'], ['2pc', 'two-phase commit'], ['bcnf', 'boyce-codd', 'normal form'],
  ['b-tree', 'btree', 'b+ tree', 'b tree'], ['lsm', 'log-structured', 'sstable'], ['acid', 'atomicity', 'durability'], ['er diagram', 'entity-relationship'], ['denormalization', 'denormalizing'],
  ['shard', 'sharding'], ['replica', 'replication'], ['execution plan', 'explain', 'query plan'], ['cap theorem', 'cap', 'pacelc'], ['pitr', 'point-in-time recovery', 'backup'], ['optimizer', 'planner'],
  ['oom', 'out of memory', 'oom killer'], ['mutex', 'lock', 'mutual exclusion'], ['virtual thread', 'virtual threads', 'loom'], ['syscall', 'system call'],
  ['race', 'race condition', 'lost update'], ['docker', 'container', 'containers'], ['cfs', 'eevdf', 'scheduler'], ['ipc', 'pipe', 'shared memory'], ['segfault', 'segmentation fault'],
  ['llm', 'language model'], ['rag', 'retrieval-augmented generation', 'retrieval'], ['mcp', 'model context protocol'], ['vector database', 'vector search', 'pgvector'],
  ['function calling', 'tool calling', 'tools'], ['jailbreak', 'prompt injection'], ['evals', 'evaluation', 'test set'], ['lora', 'fine-tuning'], ['hallucination', 'made-up'],
  ['context window', 'context length'], ['quantization', 'quantisation'], ['cross origin', 'cors'], ['subnet mask', 'cidr', 'subnet'], ['ipsec', 'vpn', 'tunnel'],
]

/** Words that say nothing about the topic, ignored when someone types a whole question. */
const FILLER = new Set('a an and are be can do does for from how i if in is it my of on or should the there to use vs was what when where which who why with would you your'.split(' '))

const norm = (s: string) => s.toLowerCase().replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, ' ').trim()
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
/** Start of a word. Written without a lookbehind, which Safari before iOS 16.4 can't parse. */
const START = '(^|[^\\p{L}\\p{N}])'
/** Whole words only, so "port" doesn't match "support"; the last word may still be half typed. */
const phrase = (q: string, partial: boolean) => new RegExp(`${START}${esc(q)}${partial ? '' : '(?![\\p{L}\\p{N}])'}`, 'iu')

export function makeSearch(entries: Entry[]) {
  const mini = new MiniSearch<Entry>({
    fields: ['heading', 'lesson', 'text'],
    tokenize: (t) => norm(t).split(/[^\p{L}\p{N}]+/u).filter(Boolean),
  })
  mini.addAll(entries)
  const byId = new Map(entries.map((e) => [e.id, e]))

  return (raw: string): Hit[] => {
    const typed = norm(raw)
    const strict = /^".+"?$/.test(typed)
    const q = typed.replace(/"/g, '').trim()
    if (q.length < 2) return []

    const re = phrase(q, !strict), whole = phrase(q, false)
    const rank = (e: Entry) => (whole.test(norm(e.heading)) ? 8 : re.test(norm(e.heading)) ? 5 : 0) + (whole.test(norm(e.lesson)) ? 2 : 0)
      + Math.min(3, (norm(e.text).match(new RegExp(whole.source, 'giu')) ?? []).length) + (e.heading === 'Say it in an interview' ? -1 : 0)
    const exact: Hit[] = entries
      .filter((e) => re.test(norm(e.heading)) || re.test(norm(e.text)))
      .map((e) => ({ e, r: rank(e) }))
      .sort((a, b) => b.r - a.r)
      .map(({ e }) => ({ ...e, exact: true, words: [q] }))
    if (strict) return exact

    const found = new Map<string, { score: number; words: Set<string> }>()
    const add = (id: string, score: number, words: string[]) => {
      const f = found.get(id) ?? { score: 0, words: new Set<string>() }
      f.score += score
      words.forEach((w) => f.words.add(w))
      found.set(id, f)
    }
    const hasDigit = /\p{N}/u
    const opts = {
      prefix: (t: string) => t.length > 2,
      fuzzy: (t: string) => (hasDigit.test(t) ? 0 : t.length > 7 ? 2 : t.length > 4 ? 1 : 0),
      boost: { heading: 4, lesson: 1.5 },
      processTerm: (t: string) => (t.length > 1 && !FILLER.has(t) ? t : null),
    }
    // Every word first. If that finds little, settle for most of them.
    let close = mini.search(q, { ...opts, combineWith: 'AND' })
    if (close.length < 3) close = [...close, ...mini.search(q, { ...opts, combineWith: 'OR' }).filter((r) => r.queryTerms.length > 1 && !close.some((c) => c.id === r.id))]
    for (const r of close) add(r.id as string, r.score, r.terms)
    for (const group of SAME) {
      const hit = group.find((g) => phrase(g, false).test(q))
      if (!hit) continue
      for (const other of group) {
        if (other === hit) continue
        const alt = phrase(other, false)
        for (const e of entries) if (alt.test(norm(e.heading))) add(e.id, 12, [other]); else if (alt.test(norm(e.text))) add(e.id, 3, [other])
      }
    }
    const seen = new Set(exact.map((e) => e.id))
    const similar = [...found].filter(([id]) => !seen.has(id)).sort((a, b) => b[1].score - a[1].score).slice(0, 20)
      .map(([id, f]): Hit => ({ ...byId.get(id)!, exact: false, words: [...f.words] }))
    return [...exact, ...similar]
  }
}

type Part = { t: string; on: boolean }

/** Where the hit's words are in a text: [start, end] pairs, in order. */
function spots(text: string, words: string[]): [number, number][] {
  const alt = [...words].sort((a, b) => b.length - a.length).map((w) => esc(w).replace(/'/g, "['’]")).join('|')
  const re = new RegExp(`${START}(${alt})`, 'giu'), out: [number, number][] = []
  for (let m = re.exec(text); m; m = re.exec(text)) { const at = m.index + m[1]!.length; out.push([at, at + m[2]!.length]) }
  return out
}

/** The text split into plain and matching parts. */
export function highlight(text: string, hit: Hit): Part[] {
  const out: Part[] = []
  let at = 0
  for (const [a, b] of spots(text, hit.words)) { out.push({ t: text.slice(at, a), on: false }, { t: text.slice(a, b), on: true }); at = b }
  return [...out, { t: text.slice(at), on: false }].filter((p) => p.t)
}

/** A short piece of the text around the first match. */
export function snippet(hit: Hit, length = 120): Part[] {
  const { text } = hit
  let from = Math.max(0, (spots(text, hit.words)[0]?.[0] ?? 0) - 36)
  if (from > 0) from = text.indexOf(' ', from) + 1
  let cut = text.slice(from, from + length)
  if (from + length < text.length) cut = cut.slice(0, cut.lastIndexOf(' ')).replace(/[\s.,:;!?”]+$/, '') + '…'
  return highlight((from > 0 ? '…' : '') + cut, hit)
}
