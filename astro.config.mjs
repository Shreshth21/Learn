import { defineConfig } from 'astro/config'
import mdx from '@astrojs/mdx'
import searchIndex from './integrations/search-index.mjs'

export default defineConfig({
  site: 'https://learn.shreshthverma.com',
  trailingSlash: 'never',
  build: { format: 'file' },
  integrations: [mdx(), searchIndex()],
  markdown: { syntaxHighlight: false },
})
