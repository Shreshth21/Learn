# Content audit

December 2026. All 43 lessons were read in full. The reader in mind is a software engineer with a few years of experience who is learning these topics from scratch and wants to really understand them, in more depth than the basics. **Understanding comes first.** A topic matters if it explains how real systems behave or what to do when they don’t. That it also helps in interviews is a bonus, and never the reason to add or keep something.

**What has changed since.** On 24 December 2026, the mistakes in section 5 were corrected and all 14 missing lessons were written: `sql-queries`, `jvm-memory`, `api-design`, `auth`, `resilience`, `caching`, `messaging`, `migrations` and `observability`, and then `app-and-database`, `thread-pools`, `web-security`, `consensus` and `kubernetes`. That closes the five gaps below. The site now has 57 lessons. Everything else in this document describes it as it was when it was read, with 43.

## On one screen

**Verdict.** What is here is accurate and well explained, and it is unusually good at the practical side: real commands, real measurements, the errors you will meet. The problem is what isn't here. The site teaches how things work underneath. It hardly teaches how to build a service: who may call it, how to design it, what happens when a neighbour is down, how work moves through a queue.

**The five biggest gaps**

1. Queues and events (Kafka, duplicates, the outbox)
2. Logging in and web security (sessions, JWT, OAuth, the common attacks)
3. Writing SQL (joins, grouping, window functions)
4. Memory in Java (heap, garbage collection, leaks)
5. API design and coping with failure (paging, idempotency keys, timeouts, circuit breakers)

**The order at a glance**

1. Follow one request
2. What your server is doing
3. Store it and find it again
4. Many people at once
5. APIs other people depend on
6. Grow past one machine
7. Run it, and fix it at 2 am
8. Build with AI

**Real work or theory?** Share of the 317 tagged sections:

| Course | Sections | Real work | Both | Theory |
|---|---|---|---|---|
| Computer networks | 112 | 33% | 34% | 33% |
| Operating systems | 55 | 29% | 35% | 36% |
| Databases | 86 | 14% | 43% | 43% |
| AI | 64 | 36% | 33% | 31% |
| **All** | **317** | **28%** | **36%** | **36%** |

So about two thirds of the site shows up directly on the job. The last third is theory: it explains why the rest behaves the way it does. The database course has the most of it, and its best lessons (indexes, query plans, isolation, locks) mix both.

**Time.** The 43 lessons add up to 19.5 hours of stated reading time. The 14 planned lessons would add about 7. With commands, questions and rereading, expect around 35 hours for what exists and 45 with everything. That is 7 to 9 weeks at 5 hours a week. These totals are estimates.

## 1. What is there

Depth: **B** = beginner, **W** = working engineer, **S** = senior.

### Computer networks

| Lesson | Covers | Depth | Verdict |
|---|---|---|---|
| type-a-url | One page load from address to screen, timings, packet layers | B | Right as the opener. The timing part is the useful bit. |
| ip-addresses | Addresses, subnets, routes, ports, NAT | W | Useful for the cloud, but too long. DHCP, OSPF/BGP, multicast and VLANs are for network teams. |
| dns | Who answers, records, TTL, DNS as a tool | W | Good. The CNAME rule and TTL parts are things people really get wrong. |
| tcp-udp | Handshake, retries, MTU, closing, refused or timed out | W to S | Strong. The MTU and "refused or timed out" sections are better than most books. |
| http | Methods, status codes, headers, cookies, caching, CORS | W | One of the best lessons. Idempotency keys get one sentence and need more. |
| https-tls | Encryption, certificates, versions, common errors | W | Good errors section. It names Java's trust store but not how to add a certificate to it. Nothing on quantum-safe key exchange. |
| http-versions | HTTP/1.1, 2 and 3, pools and timeouts | W to S | The last section is excellent and too well hidden. The rest explains why it matters. |
| realtime-grpc | SSE, WebSocket, gRPC | W | Solid. The video part doesn't belong. Webhooks are missing. |
| front-of-server | Proxies, balancers, CDNs, caches, rate limits | W to S | Dense and useful. The basic cache pattern is there, but too thin to build one with. |
| cloud | VPCs, firewalls, Kubernetes networking | W | Good, but a lot in one sitting. Traffic priority can go. |
| debugging | A fixed order, the tools, a worked example, alerts | W to S | Excellent. Monitoring gets half a page and deserves a lesson. |

### Operating systems

| Lesson | Covers | Depth | Verdict |
|---|---|---|---|
| what-an-os-does | Two modes, system calls, interrupts | B | Fine, short, mostly theory. |
| processes | Memory layout, states, fork, signals | W | Exit codes and signals are worth it. The states explain what ps shows. |
| threads | Sharing, context switches, pool size, virtual threads | W | Good. Has two statements to fix (see section 5). |
| scheduling | Goals, classic methods, Linux, load average | B to W | The weakest fit. Only the end (load average, throttling) helps at work. |
| races-and-locks | Locks, atomics, semaphores, visibility | W to S | Strong. Never names happens-before or ConcurrentHashMap. |
| deadlocks | Four conditions, prevention, pool deadlock | W to S | Good, and the "deadlock without locks" part is rare and valuable. |
| memory | Pages, page faults, low memory, stack and heap | W | Explains the machine well. Garbage collection gets a single step. |
| files-and-io | Descriptors, inodes, buffers, epoll | W to S | Very good. "Deleted but still full" is a real one. |
| ipc-and-containers | Pipes, namespaces, cgroups, layers | W | Good. No multi-stage builds, no probes. |
| debugging | First minute, vmstat, thread dumps, pressure | W to S | Excellent. Flame graphs and Java Flight Recorder are missing. |

### Databases

| Lesson | Covers | Depth | Verdict |
|---|---|---|---|
| what-a-dbms-does | Why a database, SQL groups, parts, schema levels | B | Mostly theory. Could be a third shorter. |
| tables-and-keys | From sketch to tables, keys, rules, NULL | B to W | NULL and constraints are good. Algebra is theory that helps with reading plans. |
| normalization | 1NF to 5NF, when to break the rules | W | First and last parts yes. BCNF and the splitting theory optional. |
| storage | Pages, buffer pool, heap or clustered, rows or columns | W to S | Good, and it makes indexes easier. |
| indexes | Measured speed, column order, when unused, cost | S | One of the best lessons. |
| query-plans | Scans, joins, EXPLAIN, wrong guesses | S | One of the best lessons. |
| transactions | ACID, failures, keeping them short, Spring | W | Good. Spring propagation is missing. |
| isolation | Anomalies, levels, what to do in practice | S | Excellent, tested on a real database. |
| locks-and-mvcc | Row locks, MVCC, bloat | S | Excellent. |
| recovery | Crash, log, ARIES, backups | W to S | Backups matter most. ARIES is the theory behind them. |
| scaling | Replicas, failover, partitions, sharding, CAP | S | Good. Saga gets one sentence. |
| choosing-a-database | Families, one or many, a full answer | W to S | Good practice. Two details to fix (see section 5). |

### AI

| Lesson | Covers | Depth | Verdict |
|---|---|---|---|
| how-llms-work | Guessing, training, limits | B | Good opener. |
| tokens-and-sampling | Tokens, context window, temperature | W | Right level. |
| inside-the-transformer | Attention, KV cache | S | Well done, but only the KV cache helps an app developer. |
| prompting | Roles, examples, structured output | W | Practical. |
| embeddings | Meaning as numbers, search, hybrid search | W | Good. Filtering while searching is missing. |
| rag | Chunks, search, finding the fault, access rights | W to S | Excellent. |
| tools-and-agents | Tool calls, loops, limits, MCP | W | Good and current. No word on how to test an agent. |
| fine-tuning | When it helps, LoRA, small models, hosting | W | Mostly for specialists. "Why it's bad at facts" is the keeper. |
| quality-and-safety | Injection, risks, evals | W to S | Excellent. |
| ai-in-production | Cost, speed, failure, Spring, a design round | W to S | Very good. |

## 2. Real work or theory

Every section is tagged in `src/data/sections.json`, with one short reason each.

- **work**: you use it or run into it on the job.
- **both**: you see it at work, and there’s theory behind it worth knowing.
- **book**: theory. Shown on the site as “Theory”. It explains why things behave the way they do.

The rule used: if it is hard to name the day at work when it matters, it is `book`. The tags are a judgement and not a measurement. `book` does not mean useless or optional. You can’t predict what a system will do without it. That’s why each reason on the site says what the section helps you understand.

**Most practical lessons:** both debugging lessons, http, files-and-io, races-and-locks, rag, quality-and-safety.

**Most theory:** inside-the-transformer, what-a-dbms-does, scheduling, http-versions (except its last section), what-an-os-does, recovery.

## 3. What is missing

### Whole lessons

**Written on 24 December 2026:** all 14. 1 to 7, 10 and 12 came first, then 8, 9, 11, 13 and 14.

"Flashcards" says whether the companion flashcards already revise the topic. A "yes" there means people revise something they were never taught.

| # | Lesson | Priority | Minutes | Flashcards | Why |
|---|---|---|---|---|---|
| 1 | `dbms/messaging` Queues and events | must | 35 | yes | Topics, partitions, consumer groups, offsets, duplicates, dead letters, outbox. Kafka gets two passing mentions today. |
| 2 | `networks/auth` Logging in | must | 35 | JWT only | Sessions or tokens, OAuth, single sign-on, roles. OAuth appears nowhere. |
| 3 | `dbms/sql-queries` Writing SQL | must | 35 | yes | The site shows how a query runs and not how to write one. No GROUP BY, no window function. |
| 4 | `os/jvm-memory` Memory in Java | must | 35 | yes | Heap areas, G1 and ZGC, leaks, heap dumps, container limits. |
| 5 | `networks/api-design` Designing an API | must | 30 | partly | Paging, versions, error format, idempotency keys in detail. |
| 6 | `networks/resilience` When a service is slow or down | must | 25 | yes | Timeout budgets, retries, circuit breakers, bulkheads, load shedding. Circuit breakers appear nowhere. |
| 7 | `dbms/caching` Caching without wrong answers | must | 30 | yes | The site shows the basic pattern in a few lines. Missing: stampedes, what to throw out when it is full, races between cache and database, and a cache that is down. |
| 8 | `dbms/app-and-database` Pools, ORMs and N+1 | should | 30 | N+1 only | Pool size, leaked connections, fetch joins. |
| 9 | `os/thread-pools` Thread pools and async work | should | 30 | yes | Full queues, rejection, CompletableFuture, ThreadLocal traps. |
| 10 | `networks/observability` Metrics, logs, traces | must | 25 | partly | Targets (SLOs), error budgets, trace ids, alerts worth waking up for. |
| 11 | `networks/web-security` Attacks to block | should | 25 | CSRF, SQL injection | SQL injection is explained only in the AI course. Also SSRF, secrets, and reading other people's data by changing an id. |
| 12 | `dbms/migrations` Changing a live database | must | 20 | no | Expand and contract, backfills, Flyway. |
| 13 | `os/kubernetes` For the person who writes the app | should | 30 | yes | Probes, limits, rollouts. Only its networking is taught now. |
| 14 | `dbms/consensus` Leaders, locks and clocks | should | 30 | yes | Raft in plain words, distributed locks, fencing tokens. |

**Left out on purpose, for now (nice to have):** search engines, object storage and presigned uploads, load testing, Testcontainers, GraphQL. The last fits in one paragraph of the API lesson. A short "do the sum first" part (requests per second, storage per year) fits in choosing-a-database.

**What “must” means.** You can’t understand how a real service works, or fails, without it. The order within “must” follows the learning path. Migrations and observability belong here too: every feature needs the first, and nobody understands a running system without the second.

**Where this list comes from.** Mostly from reading the site, with that question in mind. It was then compared with a [2026 backend interview guide](https://prachub.com/resources/backend-engineer-interview-guide-2026-apis-databases-caching-distributed-systems-and-debugging), which names the same topics: authorization, idempotency, paging, versioning, cache stampedes, queues with poison messages, timeouts and retries.

### Missing pieces inside lessons

| Lesson | Add | Priority |
|---|---|---|
| dbms/scaling | Hot keys, saga and outbox with a picture, PgBouncer | must |
| dbms/transactions | Spring propagation (REQUIRES_NEW), readOnly, the outbox drawn out | must |
| os/races-and-locks | ConcurrentHashMap, happens-before by name, ThreadLocal with pools | must |
| networks/http | What Bearer and JWT mean, how an idempotency key works | must |
| dbms/isolation | SKIP LOCKED and NOWAIT, retry code in Spring | should |
| networks/front-of-server | Draining a server before a release | should |
| networks/tcp-udp | The sum behind running out of ports | should |
| dbms/tables-and-keys | Time zones and timestamps, soft delete | should |
| dbms/query-plans | Fixing N+1 in JPA (fetch join, entity graph) | should |
| os/debugging | Flame graphs, Java Flight Recorder | should |
| os/processes | Turning on graceful shutdown in Spring Boot | should |
| os/ipc-and-containers | Multi-stage builds, health probes | should |
| networks/https-tls | Adding a certificate to Java's trust store | should |
| networks/realtime-grpc | Webhooks: signatures, retries, duplicates | should |
| networks/cloud | IAM roles in a paragraph | should |
| ai/tools-and-agents | How to test an agent | should |
| ai/embeddings | What goes wrong when you filter and search together | nice |
| ai/rag | Letting the model decide what to search for | nice |
| networks/http | The new QUERY method | nice |
| networks/https-tls | Key exchange that survives quantum computers | nice |

## 4. What to cut, merge or make optional

A list that only grows is no use. This gives back roughly 1.5 to 2 hours.

**Deep dives (keep, and say in the text that you can come back later)**

- `ai/inside-the-transformer`, except the KV cache
- `ai/fine-tuning`, except "why it's bad at facts" and "hosted or your own"
- The second half of `dbms/normalization`: BCNF, lossless splits, 4NF and 5NF
- The first half of `os/scheduling`: goals and classic methods

**Fold away behind a "more" button**

- Relational algebra, the three schema levels, conflict serializability
- ARIES, steal and force, the variants of two-phase locking
- The banker's algorithm, wait-die and wound-wait
- DHCP steps, OSPF and BGP, multicast, VLANs
- Video (RTMP, HLS) in `realtime-grpc`, traffic priority in `cloud`

**Move**

- "Semantic caching for AI" from `front-of-server` to `ai-in-production`. It relies on embeddings, which are taught much later.

**Say once**

- "What changed? Roll back first. Save the evidence." is explained in both debugging lessons. Keep both lessons, and let the second one point to the first.

**Remove**

- "You've finished" at the end of `networks/debugging`. In the new order it sits in the middle of the path.

## 5. What is wrong or out of date

**Done on 24 December 2026.** Every item in the first three tables below was checked against its source again and corrected in the lessons. The quotes show the old text. New since the audit: PostgreSQL 19 and Java 27 are out, and the ingress-nginx repository was archived on 24 March 2026.

### Wrong or misleading

| File | Sentence | Correction | Source |
|---|---|---|---|
| `os/threads.mdx` | "If one crashes \| Others survive \| Can bring down the whole process" | True for a memory fault in native code. In Java, an exception nobody catches ends only that thread and the rest carries on. That is how a background worker dies silently. | [Java Language Specification 11.3](https://docs.oracle.com/javase/specs/jls/se25/html/jls-11.html) |
| `os/threads.mdx` | "# all threads of a Java process, and what each is doing" (`jstack <pid>`) | `jstack` leaves out virtual threads, which the same lesson has just taught. Use `jcmd <pid> Thread.dump_to_file -format=json <file>`. The same goes for "what is every thread doing?" in `os/debugging.mdx`. | [JEP 444](https://openjdk.org/jeps/444) |
| `dbms/choosing-a-database.mdx` | "PostgreSQL alone can do JSON, full-text search, job queues and even vector search." | Vector search needs the pgvector extension. The embeddings lesson says so correctly. | [pgvector](https://github.com/pgvector/pgvector) |
| `dbms/choosing-a-database.mdx` | "bookings (show_id), bookings (customer_id, created_at)." | The first index isn't needed. UNIQUE (show_id, seat_no), one line above, already creates an index that starts with show_id. | [Unique indexes](https://www.postgresql.org/docs/current/indexes-unique.html), [multicolumn indexes](https://www.postgresql.org/docs/current/indexes-multicolumn.html) |
| `os/files-and-io.mdx` | "Kafka uses it." (about zero-copy) | Not when TLS is on, which is common in production. | [Kafka design](https://kafka.apache.org/43/design/design/) |

### Out of date or incomplete

| File | Sentence | What changed | Source |
|---|---|---|---|
| `dbms/locks-and-mvcc.mdx` | "`VACUUM FULL` really shrinks the file, but locks the table completely while it works." | PostgreSQL 19 replaces it with `REPACK`. `REPACK (CONCURRENTLY)` doesn't block reads or writes. | [PostgreSQL 19 notes](https://www.postgresql.org/docs/19/release-19.html) |
| `networks/cloud.mdx` | "It's still widely used, but its features are frozen, and Kubernetes now recommends its successor, the **Gateway API**." | Correct, but it leaves out the urgent part: the popular ingress-nginx controller was set to retire in March 2026, with no security fixes after that. | [Kubernetes statement](https://www.kubernetes.io/blog/2026/01/29/ingress-nginx-statement/) |
| `os/threads.mdx` | "Java 24 fixed that." | Fixed for `synchronized`. A few other cases remain, such as blocking while a class loads. | [JEP 491](https://openjdk.org/jeps/491) |
| `dbms/query-plans.mdx`, `indexes.mdx`, `storage.mdx` | "EXPLAIN (ANALYZE, BUFFERS)" | Still works. Since PostgreSQL 18, ANALYZE shows buffers by itself. | [PostgreSQL 18 notes](https://www.postgresql.org/docs/18/release-18.html) |
| `networks/http.mdx` | The table of methods | HTTP now has QUERY: safe, repeatable, and with a body. | [RFC 10008](https://www.rfc-editor.org/info/rfc10008) |
| `networks/https-tls.mdx` | The section on agreeing on a secret | JDK 27 turns on a quantum-safe key exchange by default. | [JEP 527](https://openjdk.org/jeps/527) |

### Links that moved

They still open, but point to the old place.

- `ai/prompting.mdx`: `docs.claude.com/...` is now `platform.claude.com/docs/en/build-with-claude/prompt-engineering/overview`
- `dbms/choosing-a-database.mdx`: `github.com/facebook/rocksdb` is now `github.com/meta/rocksdb`
- `cloud.google.com/spanner/...` is now `docs.cloud.google.com/spanner/...`
- `networks/front-of-server.mdx` and `networks/debugging.mdx` link to a section of RFC 9110. The address now redirects to an overview page and loses the section. `https://www.rfc-editor.org/rfc/rfc9110.html#section-3.7` and `#section-15.6` work.

### I couldn't confirm this

- `dbms/locks-and-mvcc.mdx` links to a CMU lecture PDF (`15445.courses.cs.cmu.edu`). The server never answered. It may be down for a while or gone.
- Six `doi.org` papers and three `dev.mysql.com` pages refuse automated checks. Open them once by hand.

## 6. The order

`src/data/path.json` holds the path. A lesson comes after the lessons whose terms it uses, useful things come early, and courses alternate so it doesn't get dull. **Bold** = also on the two-week interview route, a small option at the end of the path. *Italic* = planned when this was written. `path.json` says what is live today.

| Stage | Lessons | Why here | Live | Planned |
|---|---|---|---|---|
| 1. Follow one request | **type-a-url**, **http**, dns, ip-addresses, **tcp-udp**, **https-tls** | The picture everything else hangs on. HTTP moves from fifth to second, because it is used daily and needs little before it. | 170 min | |
| 2. What your server is doing | what-an-os-does, processes, **threads**, **memory**, ***jvm-memory***, files-and-io | Pools, timeouts and slow queries come down to threads, memory and waiting. | 132 min | 35 min |
| 3. Store it and find it again | what-a-dbms-does, tables-and-keys, ***sql-queries***, storage, **indexes**, **query-plans**, *app-and-database*, normalization | Needs pages from stage 2. Normalization comes last: breaking its rules only makes sense once joins are known. | 162 min | 65 min |
| 4. Many people at once | **races-and-locks**, **transactions**, **deadlocks**, **isolation**, **locks-and-mvcc**, *thread-pools* | A lost update in Java and one in SQL are the same bug. Side by side, each explains the other. | 132 min | 30 min |
| 5. APIs other people depend on | ***api-design***, ***auth***, http-versions, ***resilience***, realtime-grpc, *web-security* | Both sides of a call are known by now. | 55 min | 115 min |
| 6. Grow past one machine | **front-of-server**, ***caching***, recovery, **scaling**, ***messaging***, *consensus*, **choosing-a-database** | Copies and queues need transactions first. | 115 min | 95 min |
| 7. Run it, and fix it at 2 am | ipc-and-containers, scheduling, cloud, *kubernetes*, *migrations*, *observability*, **networks/debugging**, **os/debugging** | Debugging uses everything before it. | 140 min | 75 min |
| 8. Build with AI | how-llms-work, tokens-and-sampling, prompting, embeddings, rag, tools-and-agents, quality-and-safety, inside-the-transformer, fine-tuning, ai-in-production | Reuses streaming, caching, indexes and access rights. The first three need nothing, so they are a good change at any time. | 262 min | |

### What each stage gives you

1. Tell the whole story from address bar to answer, and say which part is at fault.
2. Explain exit code 137, size a thread pool, and say what happens between a write and the disk.
3. Design a few tables, write the query, read its plan, pick the right index.
4. Stop a double booking in Java and in SQL, and defend the choice.
5. Design an endpoint, say who may call it, and keep it standing when a neighbour is slow.
6. Take one app and one database to many of each, and say what you give up.
7. Ship safely, spot trouble before users do, find the cause in a fixed order.
8. Build a feature on a model, and keep its cost and risk in check.

### Terms used before they are taught, in today's order

| Where | Uses | Taught in |
|---|---|---|
| os/deadlocks | Database transactions | dbms/transactions |
| networks/cloud | Pods and containers | os/ipc-and-containers |
| networks/debugging | Thread pools, slow queries | os/threads, dbms/query-plans |
| networks/http-versions | Threads that are tied up | os/threads |
| dbms/recovery | fsync and the page cache | os/files-and-io |
| dbms/storage | Memory and pages | os/memory |
| networks/front-of-server | Embeddings | ai/embeddings |

The new path fixes all of these except the last, which needs the move in section 4.

### Inside each course

For someone who wants a single course:

- **Networks:** type-a-url, http, dns, ip-addresses, tcp-udp, https-tls, http-versions, realtime-grpc, front-of-server, cloud, debugging
- **Operating systems:** what-an-os-does, processes, threads, memory, files-and-io, races-and-locks, deadlocks, ipc-and-containers, scheduling, debugging
- **Databases:** what-a-dbms-does, tables-and-keys, storage, indexes, query-plans, normalization, transactions, isolation, locks-and-mvcc, recovery, scaling, choosing-a-database
- **AI:** how-llms-work, tokens-and-sampling, prompting, embeddings, rag, tools-and-agents, quality-and-safety, inside-the-transformer, fine-tuning, ai-in-production

**Before changing any lesson numbers:** there are 45 references such as "lesson 4" in 21 lessons. They would all point to the wrong place. Turn them into links by name first. The path can use its own order without touching the numbers.

## 7. A side note: interview in two weeks

Not the goal of the site. For someone with a date in the calendar, this is the shortest way through.

18 live lessons (8.5 hours of reading) and the 7 "must" lessons (about 3.75 hours). With practice, plan about 20 hours, or 1.5 hours a day. The lessons in *italic* were only planned when this was written. They exist now.

| Day | Read |
|---|---|
| 1 | type-a-url, http |
| 2 | tcp-udp, https-tls |
| 3 | threads, memory |
| 4 | *jvm-memory*, and "Keep-alive, timeouts and pools" from http-versions |
| 5 | *sql-queries*, writing queries by hand |
| 6 | indexes, query-plans |
| 7 | races-and-locks, deadlocks |
| 8 | transactions, isolation |
| 9 | locks-and-mvcc, then repeat days 1 to 8 with the questions |
| 10 | *api-design*, *auth* |
| 11 | *resilience*, front-of-server |
| 12 | *caching*, *messaging* |
| 13 | scaling, choosing-a-database |
| 14 | both debugging lessons, then say your answers out loud |

In each lesson, read the `work` and `both` sections first, then "Say it in an interview", then the questions. If AI is likely to come up, add rag, tools-and-agents and ai-in-production (88 minutes).

## 8. Smaller things noticed

- `front-of-server`, `cloud`, `networks/debugging` and `os/debugging` have no "See it yourself" section, though the project's own rules ask for one. The debugging lessons are full of commands anyway. The other two need it.
- The course introductions say "Eleven lessons, in order" and so on. They need new numbers when lessons are added.
- The ticket shop answer in `choosing-a-database` never says what happens when a booking is cancelled. With UNIQUE (show_id, seat_no), a cancelled row that stays in the table blocks the seat. Worth one sentence.

## 9. How this was checked

- All 43 lessons were read, and every "missing" claim was searched for across all of them.
- 202 source links were opened by script. 192 answered normally. The rest are listed in section 5.
- Fast-moving facts were compared with official pages: TLS 1.3, certificate lifetimes, PostgreSQL 18 and 19, Java 21 to 27, Kubernetes, MCP, and the OWASP list for AI apps. Apart from the items in section 5, what was checked is right.
- The sums in the lessons that were redone by hand (percentiles, temperature, rank fusion, resharding) are correct.
- Not done: the commands and code in the lessons were not run again.
