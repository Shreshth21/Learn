/** The courses on the site. Lessons live in src/content/<id>/. */
export const COURSE_IDS = ['networks', 'os', 'dbms', 'ai'] as const
export type CourseId = (typeof COURSE_IDS)[number]
export interface Course { name: string; title: string; /** One line for the home page. */ about: string; lede: string; /** Suggested searches. */ tries: string[] }

export const COURSES: Record<CourseId, Course> = {
  networks: {
    name: 'Networks',
    title: 'Computer networks, from zero',
    about: 'What happens between your browser and the server',
    lede: 'Sixteen lessons on what happens between two machines, so you can predict what a call will do and find out why it didn’t. Each one starts with a picture. You don’t need to know anything first.',
    tries: ['CORS', 'NAT', 'three-way handshake', 'SQL injection', '502'],
  },
  os: {
    name: 'Operating systems',
    title: 'Operating systems, from zero',
    about: 'What happens under your code',
    lede: 'Thirteen lessons on what the machine does with your program, so slow, stuck and killed stop being mysteries. Each one starts with a picture. You don’t need to know anything first.',
    tries: ['deadlock', 'page fault', 'virtual threads', 'readiness', 'OOM'],
  },
  dbms: {
    name: 'Databases',
    title: 'Databases (DBMS), from zero',
    about: 'How a database stores, finds and protects your data',
    lede: 'Eighteen lessons, from tables and keys to what happens inside the engine, so you know why a query is slow and why a number came out wrong. Each one starts with a picture. You don’t need to know anything first.',
    tries: ['BCNF', 'B+ tree', 'write skew', 'N+1', 'Raft'],
  },
  ai: {
    name: 'AI',
    title: 'AI for developers, from zero',
    about: 'From how a model works to building with one',
    lede: 'Ten lessons, from how a language model works to building with one, so you know what it can do, what it can’t, and what it costs. Each one starts with a picture. You don’t need maths.',
    tries: ['temperature', 'embeddings', 'RAG', 'MCP', 'prompt injection'],
  },
}
