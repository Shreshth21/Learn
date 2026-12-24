/** Someone sits between a client and a server. What do they get? */
export type Seat = 'listen' | 'pose'
export interface Setup { seat: Seat; tls: boolean; checks: boolean }
export type Msg = { from: 'client' | 'server' | 'spy'; text: string; note: string; sealed: boolean }
export interface Run { msgs: Msg[]; /** Whether the client went through with it. */ sent: boolean; /** Whether the person in the middle can read the password. */ stolen: boolean }
export function run({ seat, tls, checks }: Setup): Run {
  const plain = (stolen: boolean): Run => ({ sent: true, stolen, msgs: [{ from: 'client', text: 'password=tiger', note: 'Plain HTTP. The password goes past as readable text.', sealed: false }] })
  if (!tls) return plain(true)
  const hello: Msg = { from: 'client', text: 'Hello, key share', note: 'Two halves of a key are about to be swapped in the open. Half a key is no use to a listener.', sealed: false }
  if (seat === 'listen') return { sent: true, stolen: false, msgs: [hello, { from: 'server', text: 'bank.example’s certificate', note: 'The real server answers and proves its name. The certificate is already encrypted in TLS 1.3.', sealed: true }, { from: 'client', text: '7f a2 9c 04 e1', note: 'That’s the password going past. Without the key it’s noise.', sealed: true }] }
  const fake: Msg = { from: 'spy', text: 'Home-made certificate', note: 'You answer in the server’s place, with a certificate you made yourself.', sealed: true }
  if (checks) return { sent: false, stolen: false, msgs: [hello, fake, { from: 'client', text: 'Unknown issuer. Bye', note: 'No authority signed it, so the client hangs up before sending anything.', sealed: false }] }
  return { sent: true, stolen: true, msgs: [hello, fake, { from: 'client', text: 'password=tiger', note: 'The client never looked at who signed it. It sends the password, sealed with a key it shares with you.', sealed: false }] }
}
