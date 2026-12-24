# Labs

A lab is a small working model near the top of a lesson. It has one challenge. You play, the model reacts, and when you succeed one sentence says what you just proved.

There are 52. 51 of the 57 lessons have one, and `races-and-locks` has two. The other six are better off with a picture, and the tables below say why.

## Rules

- The model is true. It runs on rules, never on a recording. What was simplified, or made up, is said in the caption.
- One challenge, and the way to solve it is the point of the lesson. If you can win without learning it, the challenge is wrong.
- Works by touch, mouse and keyboard, at 390px and 1280px, and with reduced motion.
- No lab where a picture is better.

## How one is built

| File | What it holds |
|---|---|
| `src/labs/index.ts` | The challenge, by lesson. The only place it's written |
| `src/labs/<name>.ts` | The rules. No page, no imports, so `scripts/check.mjs` can test them |
| `src/labs/<name>.ui.ts` | What happens on screen: `export const ui` and `export const mount = play(ui)`. Loaded when the reader comes near |
| `src/components/labs/<Name>Lab.astro` | The first picture and the controls, drawn at build time by `Play.astro`. Also the line under the challenge, the caption and the icons it needs |

Then add the import and the tag to the lesson, right after its opening `Walk`, and tests for the rules to `scripts/check.mjs`. If a lab has a limited number of states, let the test walk through all of them (`reach`).

A second lab in the same lesson gets the key `<course>/<lesson>#<name>` and goes next to the section it belongs to.

### The shared parts

- **`src/labs/play.ts`** runs a lab. You write four functions: `start()`, `keys(state)`, `act(state, what, value)` and `view(state)`, and `dials(state)` if it has sliders. It draws, listens, moves the pieces from one picture to the next, keeps the keyboard focus and announces what happened.
- **`src/labs/scene.ts`** has the pieces a picture is made of: `place`, `chip`, `cube`, `note`, `table`, `list`, `meter`, `wires`, `pit` and a few more. Each has a key. A piece with the same key slides to its new place.
- **`src/labs/case.ts`** and `case.ui.ts` run both debugging labs. A new one needs only a list of faults, commands and what they print.

A state has `say`, the line under the picture. Set `won` when the challenge is met, `after` for a button that shows the other side, and `auto` to carry on by itself.

`tcp`, `race`, `btree` and `sample` came first and have their own code.

## Networks

| Lesson | Rules | What you do | What it proves |
|---|---|---|---|
| type-a-url | `visit` | Move the server away, and switch on what the browser remembers | Distance costs round trips. Only a copy avoids them all |
| http | `order` | Lose the reply to an order. The client tries again | A retry is only safe if the server recognises it |
| dns | `move` | Change an address while three resolvers remember the old one | You can't push a DNS change. You lower the TTL first, then wait |
| ip-addresses | `subnet` | Move the prefix around two devices | The prefix alone decides who is local |
| tcp-udp | `tcp` | Destroy packets in flight | A loss at the end of a message is the slow kind, because nothing behind it raises the alarm |
| https-tls | `spy` | Sit between the two sides | Listening isn't enough. You need to pose as the server, and a client that doesn't check |
| api-design | `paging` | Turn pages while the list changes | An offset repeats and skips rows. A cursor does neither |
| auth | `logout` | Use a copied login after the owner has logged out | A session can be ended. A token has to run out |
| web-security | `inject` | Put a text together that ends the query early | Glued text can become a command. A value that's sent separately can't. The rules were compared with SQLite for all 1,365 texts |
| http-versions | `lanes` | Lose one of 18 packets | HTTP/2 shares one TCP stream, so one early loss stops everyone. HTTP/3 stops one file |
| resilience | `storm` | Let three layers retry | Retries multiply: 4 × 4 × 4 = 64 |
| realtime-grpc | `news` | Set how the browser hears about news | Asking can't be both quick and cheap. The server has to be able to speak first |
| front-of-server | `drain` | Take one of three servers away | Stop new work, finish the old, then switch off |
| cloud | `gate` | Set routes, addresses and firewalls | From outside, three things must all be right. Without a route, nothing else matters |
| observability | `burn` | Use up an error budget slowly | An alarm for big fires misses a slow leak. You need several |
| debugging | `case` | Name the broken layer with two commands, three times in a row | Going in the order the request travels beats guessing |

## Operating systems

| Lesson | Rules | What you do | What it proves |
|---|---|---|---|
| what-an-os-does | No lab | | One border with one door is a picture, and the lesson has it |
| processes | `zombie` | Choose who runs next, parent or child | The kernel keeps a finished child until its parent asks how it went |
| threads | `pool` | Set the size of a thread pool | The share of waiting decides the size, so 90% waiting needs ten times the threads |
| thread-pools | `grow` | Hand tasks to a pool with a queue | Extra threads only start when the queue is full, so without a limit they never do. Compared with Java's own pool |
| memory | `frames` | Change the number of frames and the method | FIFO can get worse with more memory: 9 faults with three frames and 10 with four. LRU can't |
| jvm-memory | `heap` | Send requests, with and without a leak | Garbage alone never fills the heap. What rises after each clean-up is the leak |
| files-and-io | `plug` | Pull the plug at any step | `write()` stops in the page cache. Only `fsync` waits for the disk |
| races-and-locks | `race` | Choose which of two threads goes next | `count++` is three steps, and a switch in the middle loses work. A lock makes it impossible |
| races-and-locks, second lab | `permits` | Let threads in and out past a semaphore, and crash one | A semaphore counts permits, not rooms. A permit that isn't given back is gone for good |
| deadlocks | `stuck` | Schedule two threads with two locks | It takes a circle. With one fixed order of locks you can't make one |
| ipc-and-containers | `limit` | Take memory inside a limit | The limit belongs to the container and the kernel enforces it. 137 is 128 + 9 |
| kubernetes | `rollout` | Ship a version that starts but never answers | Only a readiness probe stops it. Without one, the broken version replaces every pod |
| scheduling | `turns` | Put three jobs in order, or let them take turns | One long job in front makes everyone wait |
| debugging | `case` | Name the full resource with two commands, three times in a row | Check each resource for use and waiting. Sometimes the answer is “none of them” |

## Databases

| Lesson | Rules | What you do | What it proves |
|---|---|---|---|
| what-a-dbms-does | No lab | | It's an overview. The other lessons are its labs |
| tables-and-keys | `orphan` | Add rows to two tables and switch the foreign key off | Without it, the database believes you |
| sql-queries | `fanout` | Join more tables to a sum | A join repeats rows, and a sum counts them again. No error tells you |
| storage | No lab | | A good drawing of a page says it. The indexes lab already counts pages |
| indexes | `btree` | Add numbers until the root splits | A B+ tree only gets taller at the root, so all leaves stay equally far away |
| query-plans | `planner` | Change how many rows match | Many scattered reads cost more than one long read |
| app-and-database | `hold` | Change the pool, and what happens while a connection is out | Requests a second times seconds held is the number you need. A bigger pool doesn't make up for waiting |
| normalization | `twice` | Change one city | A fact stored once can't have two values |
| transactions | `vanish` | Move 500 rupees and cut the power | Two updates can be torn apart. A transaction can't |
| isolation | `seat` | Let two people buy one seat | The default level allows it. A higher level or a lock stops one of them |
| locks-and-mvcc | `photo` | Read a row while someone changes it | Writers leave the old version for those who started earlier |
| caching | `stale` | Order the steps of a reader and a writer | One order in ten leaves the old value in the cache |
| recovery | `wal` | Follow a payment to the disk, then cut the power | Nothing is lost if the log goes first. Easy to lose if it doesn't |
| scaling | `lag` | Write to one server, read from another | Copies are late. Your own reads need the main server |
| consensus | `fence` | Freeze a server that has a lock | A lock with a time limit can't stop a late write. A number that only goes up can |
| messaging | `again` | Crash a worker between two steps | The work can happen twice, or not at all. So make the second time harmless |
| migrations | `rename` | Rename a column while the site is running | Add, move, and only then take away |
| choosing-a-database | No lab | | It's a judgement. A table of trade-offs is more honest than a game with one right answer |

## AI

| Lesson | Rules | What you do | What it proves |
|---|---|---|---|
| how-llms-work | `guess` | Pick words from a tiny model that has read four sentences | It picks what's likely. Nothing in it knows what's true |
| tokens-and-sampling | `sample` | Set temperature and top-p | Temperature makes a word rarer. Only top-p removes it |
| prompting | No lab | | Only a real model can answer, and faking one would teach the wrong thing. “See it yourself” does this |
| embeddings | `arrows` | Move an arrow | Cosine looks at direction and ignores length |
| rag | `chunks` | Cut a leave policy into pieces, then search it | The search can lose the answer before the model reads anything |
| tools-and-agents | `chain` | Set how often each step works, and whether it's checked | At 95% a step, 20 steps work 36% of the time. A check and one retry bring that to 95% |
| quality-and-safety | `leak` | Decide what an assistant may touch | No wording holds against every attack. Taking the access away does |
| inside-the-transformer | `look` | Turn the question arrow of one word | Attention is similarity turned into shares, the same formula as in sampling |
| fine-tuning | No lab | | The question is whether to do it at all, and the lesson's decision picture answers that |
| ai-in-production | `bill` | Change tokens, caching and stored answers | Small savings add up. Halving the bill with one change alone takes something drastic |

## What changed from the plan

- **dns:** the plan said “without anyone reaching the old server”. That can't be done: someone may still do so until the TTL runs out. The challenge is now five minutes.
- **Both debugging labs:** several cases with two commands each instead of one case with many. With one case you could try everything and learn no order.
- **tools-and-agents:** has checks and a retry as a second way to win. Steps that work 99.5% of the time are rare, so that alone would be a poor answer.
- **rag:** the search compares words and not meanings, because that can be checked by hand. It says so in the caption.
- **quality-and-safety:** which wording gets past which defence is made up, and the caption says so.
