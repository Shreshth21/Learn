# Learn

Astro + MDX site of illustrated courses. Courses are listed in `src/courses.ts`; lessons: `src/content/<course>/*.mdx`. Checks before committing: `npm run check`, `npm run build`, `npm test`.

## Content
- **Facts must be right.** Check every claim against an official source (RFC, MDN, vendor docs) and list it in the lesson's `sources`. If it can't be confirmed, leave it out.
- If a lesson uses a worked-out number, add it to `scripts/check.mjs`.
- Simple words, short sentences, for someone starting from zero. Explain a term the first time it's used.
- Every lesson: opening `Walk` diagram, visuals throughout, "See it yourself" commands, "Say it in an interview", "Check yourself".
- Example addresses come from the documentation ranges (192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24, 2001:db8::/32).

## Design
`DESIGN.md` has the whole system and `PRODUCT.md` says who it's for. In short:
- Dark only, mobile first. One scale model in matte graphite, always from the same angle. New icons and models are built with `src/draw/iso.ts`.
- Blue is the only colour of the interface. Inside pictures each colour keeps one meaning within a course. Networks: blue = you, amber = DNS or a helper in the middle, green = server, purple = encryption. Operating systems: blue = your program, amber = the kernel, green = hardware, purple = locks and isolation. Databases: blue = you or the first transaction, amber = the database at work or a second transaction, green = stored data, purple = keys, locks and logs. AI: blue = you and your app, green = the model, amber = a helper in between, purple = your documents and data. Red is always failure. Colour never says something alone.
- In diagrams, whatever arrives first is drawn closest to the receiver.
- Touch, mouse and keyboard all work, targets are at least 44px, and reduced motion is respected.
- After visual changes, check at 390px and 1280px wide.

## Labs
- One challenge per lab, running on real rules. How to build one from the shared parts, and what each one proves, is in `docs/LABS.md`.
- Challenges are written in `src/labs/index.ts`. Rules go in `src/labs/<name>.ts` without imports, and get tests in `scripts/check.mjs`.

## Fixed
- Lesson ids and heading ids never change: another app links to them. Progress lives in localStorage as `<course>:done`, and everything about it is in `src/progress.ts`, also what a reset clears.
- `src/data/path.json` is the learning order, and `src/data/sections.json` tags every section. When a heading is added or renamed, tag it there too.
