# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Software engineers with a few years of experience who are learning computer fundamentals properly for the first time. They read in the evening, on a phone or a laptop, usually one lesson at a sitting. The job: understand it for real, as a developer. Know why a system behaves the way it does, and use that at work. Being ready for interviews is a side benefit.

## Product Purpose
Four illustrated courses (Networks, Operating systems, Databases, AI), 57 lessons. Each explains one topic from zero in plain words and then goes past the basics. Success is that a reader can predict what a real system will do, and explain a failure they have never seen before. Reciting a definition doesn’t count.

## Positioning
All four courses are one picture: the life of one request. You tap a button. The request crosses a network, lands on a server where the operating system runs your code, your code asks a database, and maybe a model. Every lesson has a place on that journey.

## Operating Context
- Static site, no accounts. Progress is remembered on the device only (`<course>:done` in localStorage).
- A separate app links to lessons by URL and heading anchor, so lesson ids and heading ids are fixed.
- Every lesson: an opening step-through, diagrams, commands to try, a short recap you can say out loud, questions to check yourself, and the official sources.

## Capabilities and Constraints
- Astro and MDX, static HTML first, small vanilla TypeScript, no UI framework, self-hosted fonts.
- Labs are small working models with one goal each. Real state and real rules, not recorded animations. A simplification is stated in the caption.
- `src/data/path.json` holds the learning order and planned lessons. The order also numbers the lessons. The home page is where you learn, a course page is where you look something up, and both show the same numbers. `src/data/sections.json` tags every section as real world, a bit of both, or theory (`book` in the file). The reason next to a theory tag says what it helps you understand.
- Terms used on screen: "lesson", "step" (a lesson’s number on the path, the same on every page), "lab", "Real world", "Bit of both", "Theory", "planned".

## Brand Commitments
- Dark only. Graphite greys, modern and sleek, one confident accent. Drawn symbols with character.
- Each colour has one meaning: blue is you, amber is the helper in the middle, green is the server or stored data, purple is locks and encryption, red is failure.
- Not wanted: violet glow, bright yellow, coral as the accent, loud multi-colour layouts, transit-map layouts, a wall of small demos, a diagram where a sentence would do.
- Voice: plain words, short sentences, no em dashes in interface text.

## Evidence on Hand
57 lessons checked against official documents, listed at the end of each. Database timings were measured on PostgreSQL 16. No testimonials, user counts or ratings exist; never invent them.

## Product Principles
1. One big picture per idea, and few words.
2. Let the reader break it. Understanding comes from causing the failure.
3. The order must feel natural: always say what comes next and why.
4. Every number and behaviour shown is true, or the caption says how it is simplified.
5. Understanding comes first. Say what is used at work and what is theory, and say what the theory explains.

## Accessibility & Inclusion
Touch, mouse and keyboard all work. Targets are at least 44px. Focus is visible. Reduced motion is respected. No meaning is carried by colour alone. No sideways page scroll at 390px.
