/** Something is broken. You may run two commands, then you have to say what it is. Three right answers in a row. */
export interface Case { fault: string; /** What each command prints. */ prints: Record<string, string>; why: string }
export interface Kit { commands: { id: string; text: string; /** What the terminal shows. */ run: string }[]; faults: { id: string; text: string; icon: string }[]; cases: Case[] }
export const MAX = 2, GOAL = 3
export interface World { at: number; used: string[]; answer: string | null; streak: number }
export const fresh = (at = 0): World => ({ at, used: [], answer: null, streak: 0 })
export const now = (k: Kit, w: World) => k.cases[w.at % k.cases.length]!
export const canRun = (w: World, id: string) => w.answer === null && w.used.length < MAX && !w.used.includes(id)
export const canAnswer = (w: World) => w.answer === null && w.used.length > 0
export const run = (w: World, id: string): World => ({ ...w, used: [...w.used, id] })
export const answer = (k: Kit, w: World, id: string): World => ({ ...w, answer: id, streak: id === now(k, w).fault ? w.streak + 1 : 0 })
export const next = (w: World): World => ({ at: w.at + 1, used: [], answer: null, streak: w.streak })

const ok = { dig: '203.0.113.10', nc: 'Connection to shop.example port 443\n[tcp/https] succeeded!', ssl: 'Verify return code: 0 (ok)' }
export const OUTAGE: Kit = {
  commands: [{ id: 'dig', text: 'dig', run: 'dig +short shop.example' }, { id: 'nc', text: 'nc', run: 'nc -vz shop.example 443' }, { id: 'ssl', text: 'openssl', run: 'openssl s_client shop.example:443' }, { id: 'curl', text: 'curl', run: 'curl -I https://shop.example' }],
  faults: [{ id: 'name', text: 'Name', icon: 'book' }, { id: 'port', text: 'Port', icon: 'door' }, { id: 'cert', text: 'Certificate', icon: 'shield' }, { id: 'app', text: 'App', icon: 'server' }],
  cases: [
    { fault: 'port', why: '“Refused” means the machine is there and nothing listens on 443. The app isn’t running, or it uses another port.', prints: { dig: ok.dig, nc: 'connect to shop.example port 443\nfailed: Connection refused', ssl: 'connect: Connection refused', curl: 'curl: (7) Failed to connect to\nshop.example port 443' } },
    { fault: 'app', why: '502 comes from the proxy in front. So the name, the port and the certificate all work, and the app behind it doesn’t.', prints: { ...ok, curl: 'HTTP/2 502' } },
    { fault: 'cert', why: 'The connection works and the certificate ran out. Renewal has failed.', prints: { dig: ok.dig, nc: ok.nc, ssl: 'verify error:num=10:\ncertificate has expired', curl: 'curl: (60) SSL certificate problem:\ncertificate has expired' } },
    { fault: 'name', why: 'dig came back empty. Without an address, nothing after it can work.', prints: { dig: '(no answer)', nc: 'nodename nor servname provided,\nor not known', ssl: 'nodename nor servname provided,\nor not known', curl: 'curl: (6) Could not resolve host:\nshop.example' } },
    { fault: 'app', why: '504: the proxy waited for the app and gave up. Everything before the app is fine. Look for a slow query or a stuck service.', prints: { ...ok, curl: 'HTTP/2 504' } },
    { fault: 'port', why: 'No answer at all, not even a refusal. Packets to that port disappear, and that’s usually a firewall or a security group.', prints: { dig: ok.dig, nc: 'connect to shop.example port 443\nfailed: Operation timed out', ssl: 'connect: Operation timed out', curl: 'curl: (28) Connection timed out' } },
  ],
}
const vm = (...n: number[]) => ' r  b    si    so   us  sy  id  wa\n' + [2, 2, 5, 5, 4, 3, 3, 3].map((w, i) => String(n[i]).padStart(w)).join(' ').replace(/^ /, ' ')
const mem = (free: string, avail: string, swap: string) => `       total    free  available\nMem:    15Gi  ${free.padStart(6)}  ${avail.padStart(9)}\nSwap:  4.0Gi  ${swap.padStart(6)}`
const io = (r: string, q: string, u: string) => `Device   r_await  aqu-sz  %util\nnvme0n1  ${r.padStart(7)}  ${q.padStart(6)}  ${u.padStart(5)}`
const calm = { io: io('0.41', '0.02', '1.80'), free: mem('1.2Gi', '9.0Gi', '4.0Gi') }
export const SLOW: Kit = {
  commands: [{ id: 'up', text: 'uptime', run: 'uptime' }, { id: 'vm', text: 'vmstat', run: 'vmstat 1' }, { id: 'free', text: 'free', run: 'free -h' }, { id: 'io', text: 'iostat', run: 'iostat -xz 1' }],
  faults: [{ id: 'cpu', text: 'CPU', icon: 'cpu' }, { id: 'mem', text: 'Memory', icon: 'ram' }, { id: 'disk', text: 'Disk', icon: 'disk' }, { id: 'none', text: 'None', icon: 'lock' }],
  cases: [
    { fault: 'disk', why: '14 threads are stuck (b), and the CPU spends 73% waiting for the disk (wa). A read takes 80 ms.', prints: { up: 'load average: 14.80, 13.95, 9.12', vm: vm(1, 14, 0, 0, 4, 3, 20, 73), free: calm.free, io: io('80.20', '12.40', '99.60') } },
    { fault: 'cpu', why: '18 threads want one of 4 cores (r), and no time is left over (id 0). The disk and the memory are bored.', prints: { up: 'load average: 18.21, 17.90, 12.04', vm: vm(18, 0, 0, 0, 88, 12, 0, 0), free: calm.free, io: calm.io } },
    { fault: 'mem', why: 'The disk looks busy, but look at si and so: pages go to swap and back all the time. There isn’t enough memory, and the disk pays for it.', prints: { up: 'load average: 9.40, 8.80, 5.31', vm: vm(2, 7, 4210, 5120, 8, 12, 10, 70), free: mem('96Mi', '130Mi', '88Mi'), io: io('41.70', '9.80', '97.20') } },
    { fault: 'none', why: 'Little is “free”, but 9 GB are available. Linux uses spare memory as a cache and gives it back. The machine is bored: the app is waiting for something else.', prints: { up: 'load average: 0.62, 0.55, 0.58', vm: vm(0, 0, 0, 0, 5, 2, 93, 0), free: mem('180Mi', '9.1Gi', '4.0Gi'), io: calm.io } },
    { fault: 'cpu', why: 'A load of 11 on 4 cores, and threads queue for them (r). Most of the time goes to the kernel (sy), so look for a flood of small system calls.', prints: { up: 'load average: 11.02, 10.70, 6.33', vm: vm(11, 0, 0, 0, 21, 77, 2, 0), free: calm.free, io: calm.io } },
    { fault: 'none', why: 'No queue anywhere. When all four are idle and requests are still slow, the program waits: for a lock, a connection pool, a database or another service.', prints: { up: 'load average: 0.31, 0.40, 0.44', vm: vm(1, 0, 0, 0, 3, 1, 96, 0), free: calm.free, io: calm.io } },
  ],
}
