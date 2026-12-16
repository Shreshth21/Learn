// Checks the built site (run after `npm run build`): lesson structure, internal links, and the numbers used in the text.
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, existsSync } from 'node:fs'
import { strict as assert } from 'node:assert'

const dir = 'src/content/networks'
const files = readdirSync(dir).filter((f) => f.endsWith('.mdx'))
const text = Object.fromEntries(files.map((f) => [f.replace('.mdx', ''), readFileSync(`${dir}/${f}`, 'utf8')]))

// Every lesson has the same backbone.
const numbers = Object.values(text).map((t) => Number(t.match(/^n: (\d+)$/m)[1])).sort((a, b) => a - b)
assert.deepEqual(numbers, numbers.map((_, i) => i + 1), 'lesson numbers must run 1, 2, 3…')
for (const [id, t] of Object.entries(text)) {
  for (const need of ['<Walk', '## Say it in an interview', '## Check yourself', 'sources:']) assert(t.includes(need), `${id}: missing ${need}`)
  assert((t.match(/<Q q=/g) ?? []).length >= 4, `${id}: needs 4 questions`)
}

// Internal links point at pages that exist.
for (const id of ['../networks', ...Object.keys(text)]) {
  const html = readFileSync(`dist/networks/${id}.html`, 'utf8')
  for (const [, href] of html.matchAll(/href="(\/[^"#]*)"/g)) assert(existsSync(`dist${href}`) || existsSync(`dist${href}.html`), `${id}: broken link ${href}`)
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
// Search: the index covers every lesson and its links land on something.
const entries = JSON.parse(readFileSync('dist/networks/search.json', 'utf8'))
assert.equal(new Set(entries.map((e) => e.id.split('#')[0])).size, files.length, 'search index misses a lesson')
for (const e of entries) {
  const [page, anchor] = e.id.split('#')
  if (anchor) assert(readFileSync(`dist/networks/${page}.html`, 'utf8').includes(`id="${anchor}"`), `search: no ${e.id}`)
}
console.log(`${files.length} lessons ok: structure, links, numbers and search index.`)
