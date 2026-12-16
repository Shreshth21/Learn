/** The courses on the site. Lessons live in src/content/<id>/. */
export const COURSE_IDS = ['networks', 'os', 'ai'] as const
export type CourseId = (typeof COURSE_IDS)[number]
export interface Course { name: string; title: string; lede: string; /** Suggested searches. */ tries: string[] }

export const COURSES: Record<CourseId, Course> = {
  networks: {
    name: 'Networks',
    title: 'Computer networks, from zero',
    lede: 'Eleven lessons, in order. Each one starts with a picture and ends with how to say it in an interview. You don’t need to know anything first.',
    tries: ['CORS', 'NAT', 'three-way handshake', 'PrivateLink', '502'],
  },
  os: {
    name: 'Operating systems',
    title: 'Operating systems, from zero',
    lede: 'Ten lessons, in order, on what happens under your code. Each one starts with a picture and ends with how to say it in an interview. You don’t need to know anything first.',
    tries: ['deadlock', 'page fault', 'virtual threads', 'epoll', 'OOM'],
  },
  ai: {
    name: 'AI',
    title: 'AI for developers, from zero',
    lede: 'Ten lessons, in order, from how a language model works to building with one. Each one starts with a picture and ends with how to say it in an interview. You don’t need maths.',
    tries: ['temperature', 'embeddings', 'RAG', 'MCP', 'prompt injection'],
  },
}
