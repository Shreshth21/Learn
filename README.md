# Learn

Illustrated courses for developers who want to understand what’s under their code, live at https://learn.shreshthverma.com:

- **Computer networks** (`/networks`): 15 lessons
- **Operating systems** (`/os`): 11 lessons
- **Databases** (`/dbms`): 16 lessons
- **AI for developers** (`/ai`): 10 lessons

This site is for understanding: why a system behaves the way it does, and what to do when it doesn’t. Revision cards live in the separate flashcards app (`Shreshth21/flashcards`, Tech deck).

## Run it

```
npm install
npm run dev
```

## Where things are

| Path | What |
|---|---|
| `src/courses.ts` | The list of courses |
| `src/content/<course>/*.mdx` | One file per lesson |
| `src/components/` | Diagram pieces: `Walk` (step-through), `Seq` (messages), `Hops`, `Layers`, `Bars`, `Parts`, `Grid`, `Term` |
| `src/tones.ts` | What each colour means |
| `scripts/check.mjs` | Checks structure, links and the numbers used in the lessons |

Vercel deploys `main`.
