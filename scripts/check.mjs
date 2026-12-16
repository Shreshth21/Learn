// Checks the built site (run after `npm run build`): lesson structure, internal links, and the numbers used in the text.
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, existsSync } from 'node:fs'
import { strict as assert } from 'node:assert'

const courses = readdirSync('src/content')
const text = {}, count = {}
for (const course of courses) {
  const dir = `src/content/${course}`, files = readdirSync(dir).filter((f) => f.endsWith('.mdx'))
  count[course] = files.length
  const lessons = Object.fromEntries(files.map((f) => [f.replace('.mdx', ''), readFileSync(`${dir}/${f}`, 'utf8')]))
  for (const [id, t] of Object.entries(lessons)) text[course === 'networks' ? id : `${course}/${id}`] = t

  // Every lesson has the same backbone.
  const numbers = Object.values(lessons).map((t) => Number(t.match(/^n: (\d+)$/m)[1])).sort((a, b) => a - b)
  assert.deepEqual(numbers, numbers.map((_, i) => i + 1), `${course}: lesson numbers must run 1, 2, 3…`)
  for (const [id, t] of Object.entries(lessons)) {
    for (const need of ['<Walk', '## Say it in an interview', '## Check yourself', 'sources:']) assert(t.includes(need), `${course}/${id}: missing ${need}`)
    assert((t.match(/<Q q=/g) ?? []).length >= 4, `${course}/${id}: needs 4 questions`)
  }

  // Internal links point at pages that exist.
  for (const page of [course, ...Object.keys(lessons).map((id) => `${course}/${id}`)]) {
    const html = readFileSync(`dist/${page}.html`, 'utf8')
    for (const [, href] of html.matchAll(/href="(\/[^"#]*)"/g)) assert(existsSync(`dist${href}`) || existsSync(`dist${href}.html`), `${page}: broken link ${href}`)
  }

  // Search: the index covers every lesson and its links land on something.
  const entries = JSON.parse(readFileSync(`dist/${course}/search.json`, 'utf8'))
  assert.equal(new Set(entries.map((e) => e.id.split('#')[0])).size, files.length, `${course}: search index misses a lesson`)
  for (const e of entries) {
    const [page, anchor] = e.id.split('#')
    if (anchor) assert(readFileSync(`dist/${course}/${page}.html`, 'utf8').includes(`id="${anchor}"`), `search: no ${course}/${e.id}`)
  }
}

// The numbers in the lessons, worked out again from scratch.
const has = (id, s) => assert(text[id].includes(s), `${id}: expected “${s}”`)
const size = (prefix) => 2 ** (32 - prefix)
assert.equal(size(26), 64); assert.equal(size(24) - 2, 254); assert.equal(size(24) - 5, 251); assert.equal(size(26) - 5, 59)
has('ip-addresses', '254 usable'); has('ip-addresses', 'leaving 251'); has('ip-addresses', 'In AWS it’s 59')
assert.equal(Math.floor(130 / 64) * 64, 128); has('ip-addresses', '192.168.1.128/26')
const powmod = (b, e, m) => Number(BigInt(b) ** BigInt(e) % BigInt(m))
assert.equal(powmod(5, 6, 23), 8); assert.equal(powmod(5, 15, 23), 19); assert.equal(powmod(19, 6, 23), 2); assert.equal(powmod(8, 15, 23), 2)
has('https-tls', '19⁶ mod 23 = 2'); has('https-tls', '8¹⁵ mod 23 = 2')
const accept = createHash('sha1').update('dGhlIHNhbXBsZSBub25jZQ==258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64')
has('realtime-grpc', accept)
assert.equal('{"a":150}'.length, 9); assert.deepEqual([(1 << 3) | 0, (150 & 127) | 128, 150 >> 7], [0x08, 0x96, 0x01]); has('realtime-grpc', '08 96 01')
assert.equal(1500 - 20 - 20, 1460); has('tcp-udp', 'Bytes 2921 to 4380'); assert.equal(1460 * 3, 4380)
assert.deepEqual([1, 2, 4, 8].map((k) => Math.round((k * 10 * 1460) / 1000)), [15, 29, 58, 117])
assert.equal('{"item":"book","n":2}'.length, 21); has('http', 'Content-Length: 21')
const t = [12, 52, 95, 875, 910]; assert.deepEqual(t.map((v, i) => v - (t[i - 1] ?? 0)), [12, 40, 43, 780, 35]); has('debugging', 'DNS 12, TCP 40, TLS 43, waiting 780, download 35')
assert.equal((98 * 50 + 2 * 5000) / 100, 149); assert(1 - 0.99 ** 100 > 0.5)
// Operating systems
assert.equal(1000 / 8192 < 1, true)
assert.deepEqual([(0 + 24 + 27) / 3, (0 + 3 + 6) / 3], [17, 3]); has('os/scheduling', '÷ 3 = 17 ms')
assert.equal(8 * (1 + 90 / 10), 80); has('os/threads', '= 80 threads')
assert.deepEqual([Math.floor(8200 / 4096), 8200 % 4096, 5 * 4096 + 8], [2, 8, 20488]); has('os/memory', '20,488')
assert.deepEqual([128 + 9, 128 + 15], [137, 143]); has('os/processes', '137 is 128 + 9')
// AI
const soft = (T) => { const e = [2, 1, 0].map((x) => Math.exp(x / T)), sum = e.reduce((a, b) => a + b); return e.map((x) => Math.round((1000 * x) / sum) / 10) }
assert.deepEqual([0.5, 1].map(soft), [[86.7, 11.7, 1.6], [66.5, 24.5, 9]]); assert(Math.abs(soft(2)[0] - 50.7) < 0.11); has('ai/tokens-and-sampling', "['sunny 87', 86.7")
const cos = (a, b) => (a[0] * b[0] + a[1] * b[1]) / (Math.hypot(...a) * Math.hypot(...b))
assert.deepEqual([[6, 8], [4, 3], [4, -3]].map((v) => cos([3, 4], v).toFixed(2)), ['1.00', '0.96', '0.00']); has('ai/embeddings', '| 0.96 |')
assert.deepEqual([1 / 61 + 1 / 63, 1 / 62 + 1 / 61, 1 / 63].map((x) => x.toFixed(4)), ['0.0323', '0.0325', '0.0159']); has('ai/embeddings', '1/62 + 1/61 = 0.0325')
assert.deepEqual([5, 10, 20].map((n) => Math.round(100 * 0.95 ** n)), [77, 60, 36]); has('ai/tools-and-agents', "['36', 36, 'bad']"); assert.deepEqual([5 * 20, 5 + 20], [100, 25])
assert.equal((2 * 1000 * 8) / 1e6, 0.016); has('ai/fine-tuning', '16,000 numbers'); assert.deepEqual([16, 8, 4].map((b) => (7e9 * b) / 8 / 1e9), [14, 7, 3.5])
assert.equal((41 / 50) * 100, 82); assert.equal((38 / 50) * 100, 76)
assert.equal((3000 * 1 + 400 * 5) / 1e6, 0.005); assert.equal(400 / 80, 5); has('ai/ai-in-production', '= $500 a day')

// Databases. The timings, page counts and plans were measured on PostgreSQL 16 with a table of one million orders.
assert.deepEqual([1, 2, 3, 4].map((n) => 300 ** n), [300, 90000, 27000000, 8100000000]); has('dbms/indexes', '27 million'); has('dbms/indexes', '8.1 billion')
assert.equal(Math.round(1e6 / 7353), 136); has('dbms/storage', 'about 136 of your rows'); assert.equal(Math.ceil(Math.log2(1e6)), 20)
const school = [['Asha', 'DB', 'Rao'], ['Ravi', 'DB', 'Iyer'], ['Asha', 'OS', 'Khan']]
const rejoin = (k) => new Set(school.flatMap((a) => school.filter((b) => a[k] === b[k]).map((b) => (k === 1 ? [a[0], a[1], b[2]] : [a[0], b[1], a[2]]).join()))).size
assert.deepEqual([rejoin(2), rejoin(1)], [3, 5]); has('dbms/normalization', "['2 false', 2, 'bad']")
const moved = Array.from({ length: 20000 }, (_, i) => i).filter((h) => h % 4 !== h % 5).length / 20000
assert.equal(moved, 0.8); has('dbms/scaling', '80% of the data')
assert.equal(10000 * 1000, 1e7); has('dbms/choosing-a-database', '10 million seats a year')

console.log(`${Object.entries(count).map(([c, n]) => `${c} ${n}`).join(', ')} lessons ok: structure, links, numbers and search index.`)
