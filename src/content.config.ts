import { defineCollection } from 'astro:content'
import { z } from 'astro/zod'
import { glob } from 'astro/loaders'

const networks = defineCollection({
  loader: glob({ pattern: '*.mdx', base: './src/content/networks' }),
  schema: z.object({
    n: z.number(),
    title: z.string(),
    short: z.string(),
    part: z.enum(['The basics', 'The web', 'In production']),
    intro: z.string(),
    minutes: z.number(),
    sources: z.array(z.tuple([z.string(), z.url()])).min(2),
  }),
})

export const collections = { networks }
