# Learn

Illustrated courses, live at https://learn.shreshthverma.com. The first one is **Computer networks, from zero** (`/networks`): 11 lessons.

This site is for learning. Revision cards live in the separate flashcards app (`Shreshth21/flashcards`, Tech deck, Networks).

## Run it

```
npm install
npm run dev
```

## Where things are

| Path | What |
|---|---|
| `src/content/networks/*.mdx` | One file per lesson |
| `src/components/` | Diagram pieces: `Walk` (step-through), `Seq` (messages), `Hops`, `Layers`, `Bars`, `Parts`, `Grid`, `Term` |
| `src/tones.ts` | What each colour means |
| `scripts/check.mjs` | Checks structure, links and the numbers used in the lessons |

Vercel deploys `main`.
