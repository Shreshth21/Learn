// Checks the built site (run after `npm run build`): lesson structure, internal links, and the numbers used in the text.
import { createHash, createHmac } from 'node:crypto'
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

// The path and the section tags only name things that exist, and leave nothing out.
const data = (f) => JSON.parse(readFileSync(`src/data/${f}.json`, 'utf8')), ids = Object.keys(text).map((id) => (id.includes('/') ? id : `networks/${id}`))
assert.deepEqual(data('path').stages.flatMap((s) => s.lessons).filter((l) => l.status === 'live').map((l) => l.id).sort(), ids.sort(), 'path.json: live lessons don’t match the site')
for (const id of ids) {
  const heads = [...readFileSync(`dist/${id}.html`, 'utf8').matchAll(/<h[23] id="([^"]+)"/g)].map((m) => m[1]), tags = Object.keys(data('sections')[id]?.sections ?? {})
  for (const t of tags) assert(heads.includes(t), `sections.json: ${id} has no section ${t}`)
}

// Every lesson has one number, its place on the path, and every page shows the same one.
const order = data('path').stages.flatMap((s) => s.lessons).map((l) => l.id), page = (p) => readFileSync(`dist/${p}.html`, 'utf8')
const numbers = (p) => [...page(p).matchAll(/data-tick="([^"]+)".*?<(?:b|span)[^>]*>(\d+)</gs)].map((m) => [m[1], +m[2]])
assert.deepEqual(numbers('index'), order.map((id, i) => [id, i + 1]).filter(([id]) => ids.includes(id)), 'home: the numbers don’t follow the path')
for (const course of new Set(order.map((id) => id.split('/')[0]))) assert.deepEqual(numbers(course), numbers('index').filter(([id]) => id.startsWith(`${course}/`)), `${course}: its numbers differ from the home page`)
for (const id of ids) assert(page(id).includes(`Step ${order.indexOf(id) + 1} of ${order.length}<`), `${id}: wrong step number`)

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
assert.deepEqual([50 * 0.1, 50 * 4, 50 * 30, 200 / 50], [5, 200, 1500, 4]); has('resilience', "['1,500 needed, and you have 200', 1500, 'bad']"); has('resilience', 'Four seconds later'); assert.equal(4 ** 3, 64); has('resilience', '4 × 4 × 4 = 64 queries')
assert.equal(10 * 100 + 100, 1100); has('resilience', "['1,000 waiting', 1000, 'bad']")
assert.equal(new Date(1767225600e3).toISOString(), '2026-01-01T00:00:00.000Z'); has('api-design', 'Deprecation: @1767225600'); assert.equal(atob('MjAyNi0wMy0wMXwxMDQ'), '2026-03-01|104'); has('api-design', 'MjAyNi0wMy0wMXwxMDQ'); assert.equal(Number("9007199254740993"), 2 ** 53)
const claims = 'eyJzdWIiOiIxMDQyIiwicm9sZSI6InVzZXIiLCJleHAiOjE3NjcyMjU2MDB9'; has('auth', claims); has('auth', atob(claims)); assert(createHmac('sha256', 'demo-secret').update(`${btoa('{"alg":"HS256","typ":"JWT"}')}.${claims}`).digest('base64url').startsWith('Wwt8FYz1iYBJ2e_uZN')); has('auth', 'Wwt8FYz1iYBJ2e_uZN')
assert.deepEqual([99, 99.9, 99.99].map((p) => Math.round((100 - p) * 4320) / 10), [432, 43.2, 4.3]); assert.equal(432 / 60, 7.2); has('observability', "['7.2 hours', 432, 'srv']"); assert.deepEqual([14.4 * 1 / 720, 6 * 6 / 720, 72 / 720], [0.02, 0.05, 0.1]); assert.deepEqual([720 / 14.4, 30 / 6], [50, 5])
assert.deepEqual([20 * 5, 20 * 5 * 50000], [100, 5e6]); has('observability', "['5,000,000', 5000000, 'bad']")
// Operating systems
assert.equal(1000 / 8192 < 1, true)
assert.deepEqual([(0 + 24 + 27) / 3, (0 + 3 + 6) / 3], [17, 3]); has('os/scheduling', '÷ 3 = 17 ms')
assert.equal(8 * (1 + 90 / 10), 80); has('os/threads', '= 80 threads')
assert.deepEqual([Math.floor(8200 / 4096), 8200 % 4096, 5 * 4096 + 8], [2, 8, 20488]); has('os/memory', '20,488')
const access = (disk) => 0.99 * 10 + 0.01 * disk; assert.equal(access(5e6).toFixed(1), '50009.9'); assert.equal(Math.round(access(5e6) / 1e4), 5); assert.equal(Math.round(access(1e5) / 10), 101); has('os/memory', '50,009.9 ns')
assert.deepEqual([128 + 9, 128 + 15], [137, 143]); has('os/processes', '137 is 128 + 9')
// Java's memory: the log lines and bars were measured on Java 21. These are the sums made from them.
assert.equal(Math.round(100 * 37.8 / 1768), 2); has('os/jvm-memory', 'about 2% of the time'); assert.deepEqual([1024 / 4, Math.round(1024 * 0.7), 1024 - 717], [256, 717, 307]); has('os/jvm-memory', "['717 heap', 717, 'srv']")
// Pools and releases. The timings of the five calls were measured on Java 21.
assert.deepEqual([16, 100, 1000].map((n) => (n / 8) * 0.2), [0.4, 2.5, 25]); has('os/thread-pools', "['25', 25, 'bad']"); assert.deepEqual([300 + 200 + 400, Math.max(300, 200, 400)], [900, 400])
assert.equal(Math.ceil((4 * 90) / 60), 6); has('os/kubernetes', '4 × 90 ÷ 60 = 6'); assert(10 + 30 < 45 && 10 + 30 > 30); has('os/kubernetes', 'terminationGracePeriodSeconds: 45')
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
const closure = (from, rules) => { const s = new Set(from); for (let n = -1; n !== s.size;) { n = s.size; for (const [a, b] of rules) if ([...a].every((x) => s.has(x))) [...b].forEach((x) => s.add(x)) } return s }
/** Every smallest set of columns that reaches all of them. */
const keysOf = (all, rules) => { const found = []; for (const m of Array.from({ length: 2 ** all.length }, (_, i) => all.filter((_, k) => i & (1 << k))).sort((a, b) => a.length - b.length)) if (!found.some((f) => f.every((x) => m.includes(x))) && closure(m, rules).size === all.length) found.push(m); return found.map((k) => k.join()) }
assert.deepEqual(keysOf(['order', 'book', 'date', 'cust', 'name', 'city', 'title', 'qty'], [[['order'], ['date', 'cust']], [['cust'], ['name', 'city']], [['book'], ['title']], [['order', 'book'], ['qty']]]), ['order,book'])
assert.deepEqual(keysOf([...'ABCDE'], [['CE', 'D'], ['D', 'B'], ['C', 'A']]), ['C,E'])
const moved = Array.from({ length: 20000 }, (_, i) => i).filter((h) => h % 4 !== h % 5).length / 20000
assert.equal(moved, 0.8); has('dbms/scaling', '80% of the data')
assert.equal(10000 * 1000, 1e7); has('dbms/choosing-a-database', '10 million seats a year')

const shop = [[1, 'Asha', 500, 'paid'], [2, 'Asha', 300, 'paid'], [3, 'Ravi', 900, 'cancelled'], [4, null, 200, 'paid']], total = (rows) => rows.reduce((s, r) => s + r[2], 0)
assert.deepEqual([total(shop), total([shop[0], ...shop])], [1900, 2400]); has('dbms/sql-queries', "['1,900', 1900, 'srv'], ['500', 500, 'bad']"); assert.equal(total(shop.filter((o) => o[1] === 'Asha' && o[3] === 'paid')), 800); has('dbms/sql-queries', '-- Pune, 2, 800')
assert.deepEqual([0.9, 0.99].map((h) => Math.round(10000 * (1 - h))), [1000, 100]); has('dbms/caching', '**a hundred times**'); assert.equal(500 * 2, 1000); has('dbms/caching', '1,000 requests find nothing')
assert.deepEqual([1000 / 50, (500 * 50) / 1000, 200 * 60, 200 * 3600], [20, 25, 12000, 720000]); has('dbms/messaging', '**25 partitions**'); has('dbms/messaging', "['720,000', 720000, 'bad']"); assert.equal(5 * 60 * 1000, 300000)
assert.equal(1e7 / 5000, 2000); has('dbms/migrations', '2,000 small steps'); assert.equal((2 ** 31 - 1).toLocaleString('en'), '2,147,483,647'); has('dbms/migrations', '2,147,483,647')
assert.deepEqual([2, 31 * 2, 31 * 2 + 300].map((ms) => (500 * ms) / 1000), [1, 31, 181]); has('dbms/app-and-database', "['181', 181, 'bad']"); assert.equal(10 * (2 - 1) + 1, 11); has('dbms/app-and-database', '10 × (2 − 1) + 1 = 11'); assert.equal(12 * 10, 120); assert.equal(200 * 0.05, 10); has('dbms/app-and-database', '200 × 0.05 = 10')
for (const n of [1, 2, 3, 4, 5, 7]) has('dbms/consensus', `| ${n} | ${Math.floor(n / 2) + 1} | ${n - Math.floor(n / 2) - 1} |`)

// Labs: the rules they run on, played here without a browser.
const lab = (name) => import(`../src/labs/${name}.ts`)
const { LABS } = await lab('index'), tags = Object.entries(text).flatMap(([id, t]) => [...t.matchAll(/^<\w+Lab \/>$/gm)].map(() => (id.includes('/') ? id : `networks/${id}`)))
assert.deepEqual(tags.sort(), Object.keys(LABS).map((k) => k.split('#')[0]).sort(), 'src/labs/index.ts and the lab tags in the lessons don’t match')

const tcp = await lab('tcp')
/** Send six and destroy the given packets the first time they fly. */
const send = (mode, ...lose) => {
  const s = tcp.start(mode), left = [...lose]
  for (let i = 0; i < 5000 && !s.over; i++) { tcp.tick(s, 0.02); for (const f of [...s.flights]) { const k = left.indexOf(`${f.kind} ${f.n}`); if (k >= 0 && f.p > 0.3) { tcp.kill(s, f.id); left.splice(k, 1) } } }
  assert(s.over && !left.length, `tcp lab: stuck after losing ${lose}`)
  return { app: s.app.join(''), fast: s.fasts, slow: s.timeouts }
}
assert.deepEqual(send('tcp'), { app: '123456', fast: 0, slow: 0 })
for (const n of [1, 2, 3]) assert.deepEqual(send('tcp', `data ${n}`), { app: '123456', fast: 1, slow: 0 }, 'three packets behind it: fast resend')
for (const n of [4, 5, 6]) assert.deepEqual(send('tcp', `data ${n}`), { app: '123456', fast: 0, slow: 1 }, 'fewer than three behind it: timeout')
assert.deepEqual(send('tcp', 'ack 7'), { app: '123456', fast: 0, slow: 1 }, 'losing the last ACK costs a timeout')
assert.deepEqual(send('tcp', 'ack 3'), { app: '123456', fast: 0, slow: 0 }, 'a later ACK covers a lost one')
assert.deepEqual(send('tcp', 'data 2', 'data 4'), { app: '123456', fast: 1, slow: 0 }, 'one recovery fixes both holes')
for (let i = 0; i < 64; i++) { const lose = [1, 2, 3, 4, 5, 6].filter((n) => i & (1 << (n - 1))); assert.equal(send('tcp', ...lose.map((n) => `data ${n}`)).app, '123456'); assert.equal(send('udp', ...lose.map((n) => `data ${n}`)).app, [1, 2, 3, 4, 5, 6].filter((n) => !lose.includes(n)).join('')) }

const race = await lab('race')
assert.deepEqual(race.outcomes(false), { 6: 18, 7: 2 }); assert.deepEqual(Object.keys(race.outcomes(true)), ['7'])

const hall = await lab('permits')
/** Every order of up to eight moves: a permit is never made up, nobody waits next to a free one, and only a missing release() can block empty rooms. */
const walk = (h, left, crash) => {
  assert.equal(hall.free(h) + hall.lost(h) + hall.inside(h), hall.ROOMS); assert(!h.queue.length || !hall.free(h)); assert(!hall.stuck(h) || hall.lost(h) === hall.ROOMS)
  if (!left) return hall.stuck(h) ? 1 : 0
  return (hall.stuck(h) ? 1 : 0) + walk(hall.arrive(h), left - 1, crash) + (hall.inside(h) ? walk(hall.leave(h, true), left - 1, crash) + (crash ? walk(hall.leave(h, false), left - 1, crash) : 0) : 0)
}
assert.equal(walk(hall.open(), 8, false), 0); assert(walk(hall.open(), 8, true) > 0)

const tree = await lab('btree')
const grow = (keys) => { const t = tree.first(); let tall = 0; for (const k of keys) { if (tree.size(t) >= tree.MOST) break; const deep = tree.levels(t.root), r = tree.insert(t, k); tree.verify(t); assert(tree.find(t, k).found); assert.equal(r.taller, tree.levels(t.root) > deep); tall += r.taller } assert(tree.levels(t.root) <= 3); return tall }
assert.deepEqual([tree.levels(tree.first().root), tree.size(tree.first()), tree.scan(9)], [2, 9, 3]); tree.verify(tree.first())
assert.equal(grow([65]), 1); assert.equal(grow([20]), 0)
const up = Array.from({ length: 99 }, (_, i) => i + 1); grow(up); grow([...up].reverse())
let seed = 7; const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647
for (let i = 0; i < 500; i++) grow(Array.from({ length: 40 }, () => 1 + Math.floor(rnd() * 99)))

const { chances, topP, pick, SCORES } = await lab('sample'), at1 = chances(SCORES, 1)
assert.deepEqual([0.5, 1].map((T) => chances(SCORES, T).map((x) => Math.round(x * 1000) / 10)), [soft(0.5), soft(1)])
assert.equal(Math.round(1 / chances(SCORES, 0.2)[2] / 1000), 22); assert.equal(Math.round(1 / chances(SCORES, 0.3)[2] / 100), 8)
assert(topP(at1, 0.92)[2] > 0); assert.equal(topP(at1, 0.9)[2], 0); assert(Math.abs(topP(at1, 0.9)[0] + topP(at1, 0.9)[1] - 1) < 1e-9); assert.deepEqual(topP(at1, 0.01), [1, 0, 0])
for (let i = 0; i < 5000; i++) assert.notEqual(pick(topP(at1, 0.85), rnd()), 2); assert.equal(pick(at1, 0.999), 2)

// ---------- The rules of the other labs ----------
const near = (a, b, e, msg) => assert(Math.abs(a - b) <= e, `${msg}: ${a}, expected about ${b}`)
const words = async (...names) => Object.fromEntries(await Promise.all(names.map(async (n) => [n, await lab(n)])))
/** Every state you can reach with these moves. A move that can't be made right now returns nothing. */
const reach = (from, moves) => {
  const seen = new Map([[JSON.stringify(from), from]]), todo = [from]
  while (todo.length) { const s = todo.pop(); for (const m of moves) { const n = m(s), k = n && JSON.stringify(n); if (n && !seen.has(k)) { seen.set(k, n); todo.push(n) } } assert(seen.size < 50_000, 'a lab never ends') }
  return [...seen.values()]
}

{ // Networks
  const { visit, order, move, subnet, spy, paging, logout, lanes, storm, news, drain, gate, burn } = await words('visit', 'order', 'move', 'subnet', 'spy', 'paging', 'logout', 'lanes', 'storm', 'news', 'drain', 'gate', 'burn')
  assert.deepEqual([[false, false, 'none'], [true, false, 'none'], [true, true, 'none'], [true, true, 'ask'], [true, true, 'fresh']].map(([k, o, c]) => visit.total(visit.trips(100, k, o, c))), [400, 360, 160, 100, 0], 'visit lab')

  const twoClicks = (keys) => { let s = order.handle(order.fresh(keys), 'k1').shop; s = order.handle(s, 'k1').shop; return s.orders.length }
  assert.deepEqual([twoClicks(false), twoClicks(true)], [2, 1], 'order lab')
  assert.equal(order.handle(order.handle(order.fresh(true), 'k1').shop, 'k2').made, true, 'order lab: a new key is a new order')

  const day = move.wait(move.change(move.start()), 1440), quick = move.wait(move.change(move.wait(move.ttl(move.start(), 5), 1440)), 5)
  assert.equal(day.done, 1200, 'move lab: the last resolver after 20 hours'); assert(quick.done <= 5, 'move lab: within 5 minutes')

  assert.deepEqual([subnet.size(24), subnet.size(26), subnet.base(130, 26), subnet.bits(130)], [256, 64, 128, '10000010'], 'subnet lab')
  for (let a = 0; a < 256; a += 7) for (let b = a + 1; b < 256; b += 5) { const p = Math.max(24, subnet.smallest(a, b)); assert(p === 24 || (a >> (32 - p) === b >> (32 - p) && (p === 30 || a >> (31 - p) !== b >> (31 - p))), `subnet lab: ${a} and ${b}`) }

  const stolen = ['listen', 'pose'].flatMap((seat) => [false, true].flatMap((tls) => [false, true].map((checks) => [`${seat} ${tls ? 'tls' : 'http'} ${checks ? 'checks' : 'trusts'}`, spy.run({ seat, tls, checks }).stolen]))).filter(([, s]) => s).map(([n]) => n)
  assert.deepEqual(stolen, ['listen http trusts', 'listen http checks', 'pose http trusts', 'pose http checks', 'pose tls trusts'], 'spy lab')

  const flip = (way, change) => paging.load(change(paging.load(paging.fresh(way))))
  assert.deepEqual(paging.repeats(flip('offset', paging.arrive)), [105]); assert.deepEqual(paging.gaps(flip('offset', paging.drop)), [104])
  for (const w of reach(paging.fresh('cursor'), [(w) => w.pages.length < 3 && paging.load(w), (w) => w.list.length < 9 && w.next < 111 && paging.arrive(w), (w) => w.list.length > 5 && paging.drop(w)])) assert(!paging.repeats(w).length && !(w.pages.length && paging.gaps(w).length), 'paging lab: a cursor never repeats or skips')

  const copy = (kind, now, out) => logout.ask({ kind, now, out }).ok
  assert.deepEqual([copy('session', 0, false), copy('session', 0, true), copy('jwt', 0, true), copy('jwt', 14, true), copy('jwt', 15, false)], [true, false, true, true, false], 'logout lab')

  for (let n = 0; n < 18; n++) assert.deepEqual([lanes.stalled('1', n).length, lanes.stalled('3', n).length, lanes.stalled('2', n).length], [1, 1, n < 13 ? 6 : 18 - n], `lanes lab: packet ${n}`)
  assert.deepEqual([storm.calls(4, true), storm.calls(4, false)], [[4, 16, 64], [4, 4, 4]], 'storm lab')

  assert.deepEqual([news.hour('poll', 10, 120), news.hour('long', 0, 120).requests, news.hour('long', 0, 6).requests, news.hour('sse', 0, 240).requests], [{ requests: 360, late: 10 }, 120, 60, 1], 'news lab')
  assert(![1, 2, 5, 10, 20, 30, 60].some((s) => news.good(news.hour('poll', s, 6))), 'news lab: polling can never win')

  // Switching off is only free once the server is off the list and empty. That takes at least 5 seconds.
  const B = 1, runs = (order) => order.reduce((w, m) => (m === 't' ? drain.tick(w) : m === 'n' ? drain.notReady(w, B) : drain.off(w, B)), drain.fresh())
  const failsIn = (wait, tell) => { let w = runs([...(tell ? ['n'] : []), ...Array(wait).fill('t'), 'x']); for (let i = 0; i < 12; i++) w = drain.tick(w); return w.failed }
  assert(Array.from({ length: 12 }, (_, i) => failsIn(i, false)).every((f) => f > 0), 'drain lab: without a warning, something always fails')
  assert(failsIn(0, true) > 0 && failsIn(4, true) > 0 && failsIn(8, true) === 0, 'drain lab: tell, wait, then switch off')

  const boxes = [false, true].flatMap((route) => [false, true].flatMap((ip) => ['nobody', 'app', 'anyone'].map((from) => ({ route, ip, from }))))
  assert.equal(boxes.filter((b) => gate.outside(b) === 'open').length, 1); assert(!gate.solved(gate.fresh()))
  for (const db of boxes) assert.equal(gate.solved({ app: { route: true, ip: true, from: 'anyone' }, db }), db.from !== 'nobody' && !(db.route && db.ip && db.from === 'anyone'), 'gate lab')

  near(burn.burn(0.0144), 14.4, 1e-9, 'burn lab'); near(burn.used(0.0144, 1), 0.02, 1e-9, '14.4 for an hour'); near(burn.used(0.006, 6), 0.05, 1e-9, '6 for six hours'); near(burn.used(0.001, 72), 0.1, 1e-9, '1 for three days')
  assert.equal(burn.ringing(0.01, 168, burn.ALARMS.slice(0, 1)), null); assert(burn.used(0.01, 168) > 1 && burn.ringing(0.01, 168, burn.ALARMS).wakes)
}

{ // Operating systems
  const { zombie, pool, frames, heap, plug, stuck, turns, limit, case: cases } = await words('zombie', 'pool', 'frames', 'heap', 'plug', 'stuck', 'turns', 'limit', 'case')
  const family = (asks) => reach(zombie.fresh(asks), [(w) => zombie.canParent(w) && zombie.runParent(w), (w) => zombie.canKid(w) && zombie.runKid(w)])
  assert(family(false).some((w) => w.kid === 'zombie' && w.parent === 'running'), 'zombie lab: there is one')
  for (const asks of [false, true]) assert(family(asks).filter((w) => w.parent === 'gone' && !zombie.canKid(w)).every((w) => w.kid === 'gone'), 'zombie lab: none is left when the parent has gone')

  assert.deepEqual([pool.best(4, 10, 90), pool.best(4, 100, 0)], [40, 4]); near(pool.pool(40, 4, 10, 90).rate, 400, 1e-6, 'pool lab'); near(pool.pool(80, 4, 10, 90).rate, 400, 1e-6, 'pool lab: more threads'); near(pool.pool(80, 4, 10, 90).ms, 200, 1e-6, 'pool lab: more waiting')
  assert.deepEqual([frames.faults(frames.REFS, 3, 'fifo'), frames.faults(frames.REFS, 4, 'fifo'), frames.faults(frames.REFS, 3, 'lru'), frames.faults(frames.REFS, 4, 'lru')], [9, 10, 10, 8], 'frames lab')

  const serve = (leak, n) => { let h = heap.fresh(); for (let i = 0; i < n && !h.out; i++) h = heap.request(h, leak).heap; return h }
  assert(!serve(false, 1000).out && serve(true, 1000).out, 'heap lab: only the leak runs out'); assert(serve(true, 1000).floor.every((x, i, a) => !i || x > a[i - 1]), 'heap lab: the floor keeps rising')

  const save = (sync) => reach(plug.fresh(sync), [(w) => !w.dead && w.pc < plug.steps(sync).length && plug.step(w), (w) => !w.dead && plug.later(w), (w) => !w.dead && plug.pull(w)])
  assert(save(false).some(plug.lied) && !save(true).some(plug.lied), 'plug lab: fsync keeps the promise')

  const locks = (same) => reach(stuck.fresh(same), [0, 1].map((t) => (w) => stuck.canRun(w, t) && stuck.step(w, t)))
  assert(locks(false).some(stuck.stuck) && !locks(true).some(stuck.stuck), 'stuck lab: one order, no deadlock'); assert(locks(true).every((w) => stuck.over(w) || stuck.canRun(w, 0) || stuck.canRun(w, 1)))

  assert.deepEqual([turns.average(turns.inOrder(['A', 'B', 'C'])), turns.average(turns.inOrder(['B', 'C', 'A'])), turns.average(turns.inTurns(4))], [17, 3, 17 / 3], 'turns lab')
  assert(Math.min(...[1, 2, 3, 4, 6, 8, 12, 24].map((q) => turns.average(turns.inTurns(q)))) > 3, 'turns lab: slices never reach 3')

  const full = [...Array(50)].reduce((w) => (w.dead ? w : limit.ask(w, 128)), limit.fresh(512))
  assert(full.dead && full.used <= 512 && full.used + limit.OTHERS < limit.MACHINE); assert.equal(limit.exitCode(9), 137)

  // Two commands are always enough: for every case, some pair gives an answer that no other fault gives.
  for (const kit of [cases.OUTAGE, cases.SLOW]) for (const c of kit.cases) {
    const ids = kit.commands.map((x) => x.id); assert(kit.faults.some((f) => f.id === c.fault) && ids.every((i) => c.prints[i]))
    assert(ids.some((a) => ids.some((b) => kit.cases.every((o) => o.fault === c.fault || o.prints[a] !== c.prints[a] || o.prints[b] !== c.prints[b]))), `case lab: “${c.why}” can’t be told apart`)
  }
  let w = cases.fresh(); for (let i = 0; i < 3; i++) { w = cases.answer(cases.OUTAGE, cases.run(w, 'dig'), cases.now(cases.OUTAGE, w).fault); if (i < 2) w = cases.next(w) }
  assert.equal(w.streak, cases.GOAL); assert.equal(cases.answer(cases.OUTAGE, cases.next(w), 'x').streak, 0)
}

{ // Databases
  const { orphan, fanout, planner, twice, vanish, seat, photo, stale, wal, lag, again, rename } = await words('orphan', 'fanout', 'planner', 'twice', 'vanish', 'seat', 'photo', 'stale', 'wal', 'lag', 'again', 'rename')
  const keyed = orphan.fresh(), loose = orphan.setKey(keyed, false).world, bad = orphan.insert(loose, 99).world
  assert(orphan.insert(keyed, 99).error && orphan.remove(keyed, 1).error && !orphan.remove(keyed, 2).error); assert.equal(orphan.orphans(bad).length, 1); assert(orphan.setKey(bad, true).error, 'orphan lab: the key checks old rows')

  const total = (customers, items) => fanout.sum(fanout.rows({ customers, items }))
  assert.deepEqual([total(false, 'no'), total(true, 'no'), total(false, 'join'), total(true, 'join'), total(false, 'summed'), fanout.RIGHT], [1900, 1700, 2400, 2200, 1900, 1900], 'fanout lab')

  assert.equal(planner.scan(), 19853); near(planner.index(20, false), 84, 1, 'planner lab'); assert.equal(planner.cheaper(1000, false), 'index'); assert.equal(planner.cheaper(10_000, false), 'scan'); assert.equal(planner.cheaper(100_000, true), 'index')

  const messy = reach(twice.fresh(false), [0, 1, 2].map((i) => (w) => twice.editRow(w, i))), neat = reach(twice.fresh(true), ['Asha', 'Ravi'].map((p) => (w) => twice.editOwn(w, p)))
  assert(messy.some((w) => twice.cities(w, 'Asha').length === 2) && neat.every((w) => twice.cities(w, 'Asha').length === 1), 'twice lab')

  const pay = (tx) => reach(vanish.fresh(tx), [(w) => !w.dead && w.pc < vanish.steps(tx).length && vanish.step(w), (w) => !w.dead && vanish.crash(w)]).filter((w) => w.dead).map((w) => w.saved[0] + w.saved[1])
  assert(pay(false).includes(700) && pay(true).every((t) => t === 1200), 'vanish lab')

  const sold = (mode) => reach(seat.fresh(mode), [0, 1].map((t) => (w) => seat.canRun(w, t) && seat.step(w, t)))
  assert.deepEqual(['rc', 'rr', 'lock'].map((m) => Math.max(...sold(m).map((w) => w.sold))), [2, 1, 1], 'seat lab'); for (const m of ['rc', 'rr', 'lock']) assert(sold(m).every((w) => seat.over(w) || seat.canRun(w, 0) || seat.canRun(w, 1)), 'seat lab: nobody waits for ever')

  const reads = (level) => { let w = photo.read(photo.fresh(level)); w = photo.read(photo.update(w)); return photo.read(photo.commit(w)).reads.map((r) => r.value) }
  assert.deepEqual([reads('rc'), reads('rr')], [[100, 100, 50], [100, 100, 100]], 'photo lab')

  assert.deepEqual(stale.outcomes(true), { all: 10, wrong: 1 }); assert(stale.outcomes(false).wrong > 1, 'stale lab: cache first is worse')

  const pays = (mode) => reach(wal.fresh(mode), [(w) => !w.dead && w.pc < 4 && wal.step(w), (w) => !w.dead && wal.crash(w)]).filter((w) => w.dead).map(wal.restart)
  assert(pays('log').every((w) => !w.said || w.mem === 50) && pays('late').some((w) => w.said && w.mem === 100), 'wal lab')

  assert.deepEqual([false, true].map((own) => lag.missing(lag.reload(lag.post(lag.fresh(own))))), [1, 0], 'lag lab'); assert.equal(lag.missing(lag.reload(lag.arrive(lag.post(lag.fresh(false))))), 0)

  const work = (mode) => reach({ ...again.fresh(mode), left: 2 }, [(w) => !w.crashed && !again.finished(w) && again.step(w), (w) => !w.crashed && w.left && !again.finished(w) && again.crash({ ...w, left: w.left - 1 }), (w) => w.crashed && again.restart(w)]).filter(again.finished)
  assert(work('work').some((w) => again.twice(w).length) && work('work').every((w) => w.stock <= 7), 'again lab: twice, never lost'); assert(work('mark').some((w) => w.stock > 7) && work('mark').every((w) => !again.twice(w).length), 'again lab: lost, never twice'); assert(work('ids').every((w) => w.stock === 7), 'again lab: exactly right')

  // Copying too early does no harm, but it has to be done again.
  const paths = (w, done = []) => (w.error ? [] : rename.done(w) ? [done.join(' ')] : ['rename', 'add', 'copy', 'release', 'drop'].filter((m) => rename.can(w, m)).map((m) => [m, rename.go(w, m)]).filter(([, n]) => JSON.stringify(n) !== JSON.stringify(w)).flatMap(([m, n]) => paths(n, [...done, m])))
  assert.deepEqual(paths(rename.fresh()).sort(), ['add copy release copy release release drop', 'add release copy release release drop'], 'rename lab')
}

{ // Pools, attacks, locks and releases
  const { hold, grow, inject, fence, rollout } = await words('hold', 'grow', 'inject', 'fence', 'rollout')
  const pages = [5, 10, 15, 20, 25, 30, 35, 40].flatMap((pool) => [true, false].flatMap((inside) => [true, false].map((each) => ({ pool, inside, each }))))
  assert.deepEqual(pages.filter((p) => p.pool <= 10 && hold.served(p) === hold.ASKED).map((p) => [p.inside, p.each]), [[false, false], [false, false]], 'hold lab: with ten connections, it takes both')
  assert(pages.filter((p) => p.inside).every((p) => hold.served(p) < hold.ASKED), 'hold lab: a bigger pool never makes up for the payment'); assert.deepEqual([hold.held(pages[4]), hold.needed(pages[4])], [362, 181])

  const fill = (room, n) => { let pool = grow.fresh(room); const went = []; for (let i = 0; i < n; i++) { const r = grow.give(pool); pool = r.pool; went.push(r.where) } return { pool, went } }
  assert.deepEqual(fill(3, 8).went, ['new', 'new', 'queue', 'queue', 'queue', 'extra', 'extra', 'refused'], 'grow lab: as printed in the lesson')
  assert(reach(grow.fresh(null), [(p) => !grow.full(p) && p.next < 18 && grow.give(p).pool, (p) => p.next < 18 && grow.busy(p) && grow.finish(p).pool]).every((p) => p.threads.length <= 2 && !p.refused.length), 'grow lab: without a limit, never a third thread')

  // Every text of up to five pieces. This was also compared with SQLite, and all of them came out the same.
  const texts = (n) => (n ? texts(n - 1).flatMap((x) => [x, ...(x.length === n - 1 ? Object.keys(inject.PIECES).map((p) => [...x, p]) : [])]) : [[]]), stolen = texts(5).filter((x) => inject.foreign(inject.ask(x, true)).length)
  assert.equal(texts(5).length, 1365); assert.equal(stolen.length, 55, 'inject lab'); assert(stolen.every((x) => x.includes('quote') && x.lastIndexOf('or') > x.indexOf('quote')), 'inject lab: it takes a quote first'); assert(texts(5).every((x) => !inject.foreign(inject.ask(x, false)).length), 'inject lab: sent separately, nothing gets out')
  assert.deepEqual([['paid'], ['paid', 'quote'], ['paid', 'or'], ['paid', 'quote', 'or', 'dash']].map((x) => inject.ask(x, true)?.length ?? null), [2, null, 0, 4])

  const late = (checks) => reach(fence.fresh(checks), [(w) => fence.canRun(w, 0) && fence.step(w, 0), (w) => fence.canRun(w, 1) && fence.step(w, 1), (w) => w.lock !== null && fence.expire(w)])
  assert(late(false).some((w) => w.spoiled) && late(true).every((w) => !w.spoiled) && late(true).some((w) => w.servers.some((s) => s.end === 'refused')), 'fence lab'); assert(late(false).every((w) => w.servers.every((s) => s.pc === 2) || fence.canRun(w, 0) || fence.canRun(w, 1) || w.lock !== null), 'fence lab: nobody waits for ever')

  const release = (probe, version, from = rollout.fresh(probe)) => { let w = rollout.ship(from, version), worst = rollout.errors(w), n = 0; const seen = [w]; for (; !rollout.still(w) && n < 20; n++) { w = rollout.tick(w); worst = Math.max(worst, rollout.errors(w)); seen.push(w) } assert(n < 20, 'rollout lab: it comes to an end'); for (const x of seen) { assert(x.pods.length <= 5, 'rollout lab: never more than five'); assert(x.pods.filter((p) => p.ready).length >= 3, 'rollout lab: never fewer than three'); assert.equal(new Set(x.pods.map((p) => p.slot)).size, x.pods.length) } return { w, worst, done: rollout.done(w) } }
  assert.deepEqual(['none', 'live', 'ready'].map((p) => { const r = release(p, '2.0'); return [r.worst, r.done] }), [[100, true], [100, true], [0, false]], 'rollout lab: only readiness stops it')
  for (const p of ['none', 'live', 'ready']) for (const v of ['1.8', '2.1']) { const r = release(p, v, release(p, '2.0').w); assert(r.done && rollout.errors(r.w) === 0, 'rollout lab: there is always a way out') }
  assert.deepEqual(release('ready', '2.0').w.pods.map((p) => p.version).sort(), ['1.8', '1.8', '1.8', '2.0', '2.0'])
}

{ // Progress: one lesson can be taken back, and a reset clears what you've done but no settings.
  const kept = new Map(), box = { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v), removeItem: (k) => kept.delete(k) }
  const before = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: new Proxy(box, { ownKeys: () => [...kept.keys()], getOwnPropertyDescriptor: () => ({ enumerable: true, configurable: true }) }) })
  const p = await import('../src/progress.ts')
  p.setDone('os', 'threads', true); p.setDone('os', 'memory', true); p.setDone('os', 'threads', false); p.setDone('dbms', 'indexes', true)
  assert.deepEqual([[...p.readDone('os')], [...p.readDone('dbms')]], [['memory'], ['indexes']], 'progress: only that lesson is taken back')
  kept.set(p.LABS_KEY, '["race","tcp","race2"]'); kept.set(p.CHECKS_KEY, '{"a":1,"b":0}'); kept.set('learn:route', 'short'); kept.set('undefined:done', '[null]')
  assert.deepEqual(p.progress(), { lessons: 2, labs: 3, answers: 2 }); p.reset()
  assert.deepEqual([...kept.keys()], ['learn:route'], 'progress: a reset keeps the route'); assert.deepEqual(p.progress(), { lessons: 0, labs: 0, answers: 0 })
  if (before) Object.defineProperty(globalThis, 'localStorage', before); else delete globalThis.localStorage
  // The script of a lesson looks for this one box. Nine lessons were never saved, because it found something in the lab instead.
  assert(readFileSync('src/scripts/lesson.ts', 'utf8').includes("'.next[data-course]'"))
  for (const c of Object.keys(count)) for (const f of readdirSync(`dist/${c}`).filter((x) => x.endsWith('.html'))) assert.equal([...readFileSync(`dist/${c}/${f}`, 'utf8').matchAll(new RegExp(`class="next" data-id="${f.replace('.html', '')}" data-course="${c}"`, 'g'))].length, 1, `${c}/${f}: one box that marks it as done`)
  for (const [c, n] of Object.entries(count)) { // Number tiles: only the course's own numbers lead somewhere.
    const tiles = [...readFileSync(`dist/${c}.html`, 'utf8').matchAll(/<(a|span)\b[^>]*data-tile="([^/"]+)\/[^>]*>/g)]
    assert.deepEqual([tiles.length, tiles.filter((t) => t[1] === 'a').length], [Object.values(count).reduce((a, b) => a + b), n], `${c}: tiles`)
    for (const t of tiles) assert.equal(t[1] === 'a' && t[0].includes('href='), t[2] === c, `${c}: ${t[0]}`)
  }
  const home = readFileSync('dist/index.html', 'utf8'); assert.equal([...home.matchAll(/data-tick="/g)].length, Object.values(count).reduce((a, b) => a + b), 'every lesson on the path has a square')
}

{ // AI
  const { guess, arrows, chunks, chain, leak, look, bill } = await words('guess', 'arrows', 'chunks', 'chain', 'leak', 'look', 'bill')
  const say = (back, text = guess.START) => { const n = guess.next(text, back); return n.length ? n.flatMap((x) => say(back, [...text, x.word])) : [text] }
  assert.deepEqual([say(1).length, say(1).filter(guess.isTrue).length, say(3).length, say(3).filter(guess.isTrue).length], [9, 3, 3, 3], 'guess lab'); assert.deepEqual([guess.next(['is'], 1)[0].word, guess.next(['is'], 1)[0].share], ['paris', 0.5])

  assert.deepEqual([arrows.cosine([3, 4], [6, 8]), arrows.cosine([3, 4], [4, 3]), arrows.cosine([3, 4], [4, -3]), arrows.cosine([3, 4], [-3, -4]), arrows.gap([3, 4], [6, 8]), arrows.len([6, 8])], [1, 0.96, 0, -1, 5, 10], 'arrows lab')
  const long = []; for (let x = -8; x <= 8; x++) for (let y = -8; y <= 8; y++) if (arrows.cosine([3, 4], [x, y]) > 0.9999 && arrows.len([x, y]) === 10) long.push([x, y]); assert.deepEqual(long, [[6, 8]])

  assert.deepEqual([1, 2, 3, 4, 5, 6].map((n) => chunks.search(n, false).answered), [false, true, false, true, true, true]); assert.deepEqual([1, 2, 3].map((n) => chunks.search(n, true).answered), [true, false, true], 'chunks lab')
  for (let n = 1; n < 7; n++) for (const lap of [false, true]) { const r = chunks.search(n, lap); assert(r.topic, 'chunks lab: the best piece is always about carrying over'); assert(new Set(r.pieces.flat()).size === chunks.DOC.length) }

  near(chain.whole(0.95, 20, false), 0.36, 0.005, 'chain lab'); near(chain.whole(0.995, 20, false), 0.905, 0.001, 'chain lab'); near(chain.whole(0.95, 20, true), 0.951, 0.001, 'chain lab: with checks'); assert(chain.whole(0.99, 20, false) < 0.9)

  for (const plea of [false, true]) for (const filter of [false, true]) { assert(leak.leaks({ data: true, send: 'yes', plea, filter }) > 0, 'leak lab: words alone never hold'); for (const [data, send] of [[false, 'yes'], [true, 'ask'], [true, 'no']]) assert.equal(leak.leaks({ data, send, plea, filter }), 0, 'leak lab: taking something away does') }

  const seen = look.shares(65, 6); near(seen.reduce((a, b) => a + b), 1, 1e-9, 'look lab'); assert(seen[look.RIGHT] > 0.8 && look.shares(65, 1)[look.RIGHT] < 0.8 && look.shares(145, 8)[look.RIGHT] < 0.1); near(look.shares(200, 0)[0], 0.2, 1e-9, 'look lab: no strength')

  near(bill.bill(bill.START).total, 500, 1e-9, 'bill lab'); near(bill.bill({ ...bill.START, stored: 0.5 }).total, 250, 1e-9, 'bill lab'); for (const one of [{ passages: 1 }, { out: 100 }, { cache: true }, { stored: 0.45 }]) assert(bill.bill({ ...bill.START, ...one }).total > 250, 'bill lab: one change is not enough')
}

console.log(`${Object.entries(count).map(([c, n]) => `${c} ${n}`).join(', ')} lessons and ${Object.keys(LABS).length} labs ok: structure, links, numbers, rules and search index.`)
