import { defineCollection } from 'astro:content'
import { z } from 'astro/zod'
import { glob } from 'astro/loaders'

const course = (id: string) => defineCollection({
  loader: glob({ pattern: '*.mdx', base: `./src/content/${id}` }),
  schema: z.object({
    n: z.number(),
    title: z.string(),
    short: z.string(),
    /** The heading this lesson sits under on the course page. */
    part: z.string(),
    intro: z.string(),
    minutes: z.number(),
    sources: z.array(z.tuple([z.string(), z.url()])).min(2),
  }),
})

export const collections = { networks: course('networks'), os: course('os'), dbms: course('dbms'), ai: course('ai') }
