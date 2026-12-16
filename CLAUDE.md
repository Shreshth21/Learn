# Learn

Astro + MDX site of illustrated courses. Courses are listed in `src/courses.ts`; lessons: `src/content/<course>/*.mdx`. Checks before committing: `npm run check`, `npm run build`, `npm test`.

## Content
- **Facts must be right.** Check every claim against an official source (RFC, MDN, vendor docs) and list it in the lesson's `sources`. If it can't be confirmed, leave it out.
- If a lesson uses a worked-out number, add it to `scripts/check.mjs`.
- Simple words, short sentences, for someone starting from zero. Explain a term the first time it's used.
- Every lesson: opening `Walk` diagram, visuals throughout, "See it yourself" commands, "Say it in an interview", "Check yourself".
- Example addresses come from the documentation ranges (192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24, 2001:db8::/32).

## Design
- Dark only, mobile first. Each colour keeps one meaning within a course. Networks: blue = you, amber = DNS or a helper in the middle, green = server, purple = encryption. Operating systems: blue = your program, amber = the kernel, green = hardware, purple = locks and isolation. Databases: blue = you or the first transaction, amber = the database at work or a second transaction, green = stored data, purple = keys, locks and logs. AI: blue = you and your app, green = the model, amber = a helper in between, purple = your documents and data. Red is always failure.
- In diagrams, whatever arrives first is drawn closest to the receiver.
- After visual changes, check at 390px and 1280px wide.
