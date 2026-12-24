---
name: Learn
description: Four illustrated courses built as one scale model, machined from matte graphite.
colors:
  you-blue: "#4aa5f5"
  you-blue-side: "#2569a8"
  helper-amber: "#e09a48"
  server-green: "#4fbd88"
  lock-purple: "#bd8ddb"
  failure-red: "#f2695f"
  pit: "#131416"
  graphite: "#1a1b1d"
  stage: "#1f2022"
  surface: "#242629"
  raise: "#2f3135"
  line: "#36383d"
  text: "#edece9"
  text-body: "#c6c6c5"
  text-mute: "#9b9da2"
  ink: "#10151b"
typography:
  display:
    fontFamily: "Familjen Grotesk Variable, Atkinson Hyperlegible Next Variable, system-ui, sans-serif"
    fontSize: "54px"
    fontWeight: 700
    lineHeight: 1.02
    letterSpacing: "-0.022em"
  headline:
    fontFamily: "Familjen Grotesk Variable, Atkinson Hyperlegible Next Variable, system-ui, sans-serif"
    fontSize: "34px"
    fontWeight: 700
    lineHeight: 1.12
    letterSpacing: "-0.018em"
  title:
    fontFamily: "Familjen Grotesk Variable, Atkinson Hyperlegible Next Variable, system-ui, sans-serif"
    fontSize: "24px"
    fontWeight: 700
    lineHeight: 1.12
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Atkinson Hyperlegible Next Variable, system-ui, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.62
  code:
    fontFamily: "JetBrains Mono Variable, ui-monospace, monospace"
    fontSize: "13.5px"
    fontWeight: 400
    lineHeight: 1.7
rounded:
  tag: "8px"
  key: "11px"
  figure: "14px"
  lab: "18px"
spacing:
  gutter: "20px"
  figure: "18px"
  section: "72px"
components:
  key-primary:
    backgroundColor: "{colors.you-blue}"
    textColor: "{colors.ink}"
    rounded: "{rounded.key}"
    height: "46px"
  key-quiet:
    backgroundColor: "#3b3e43"
    textColor: "{colors.text}"
    rounded: "{rounded.key}"
    height: "46px"
  figure:
    backgroundColor: "{colors.stage}"
    rounded: "{rounded.figure}"
  lab:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.lab}"
---

# Design System: Learn

## Overview

**Creative North Star: "The scale model"**

Everything a request passes through is a model on a table, seen from the same angle, machined from the same matte graphite. The home page is the whole model. A course page is one part of it, up close. A lesson is what happens inside. Parts are drawn in three flat tones, one for each visible side, with no outlines, no gloss and no glow.

Colour is light, not paint. A part is grey until it does something. When it does, it takes the colour of its role. Finishing a lesson changes the model for good: a stud on the course's base and a step on the path turn blue.

**Key characteristics:**
- One angle everywhere (isometric, 30°), from the home scene down to list markers
- Graphite surfaces, told apart by tone and never by a border around everything
- Blue is the only colour of the interface. The others appear inside pictures
- Anything you can press has a side, and goes down when you press it

## Colors

Greys with a trace of blue, and five colours that each mean one thing.

### Primary
- **You blue** (#4aa5f5, side #2569a8): you, your program, your question. Also every button, link, focus ring, the current section and finished lessons.

### Secondary
Only inside pictures, always next to a label.
- **Helper amber** (#e09a48): DNS, the kernel, the database at work, whoever stands in the middle.
- **Server green** (#4fbd88): servers, hardware, stored data, the model.
- **Lock purple** (#bd8ddb): encryption, locks, keys, isolation, your documents.
- **Failure red** (#f2695f): something went wrong. Nothing else, ever.

The faces of the models are lighter and darker steps of these same colours and greys. They live in `iso.css` and are never used for text or interface.

Each has a dark side for blocks, a deep tint for backgrounds and a light tint for text (`-s` and `-t` in `global.css`, or `--c --cd --cs --ct` inside a `.k-<tone>`).

### Neutral
- **Pit** (#131416): wells such as code, slider tracks and empty slots.
- **Graphite** (#1a1b1d): the page. **Stage** (#1f2022): behind figures. **Surface** (#242629): labs. **Raise** (#2f3135): the current row, chips.
- **Text** (#edece9), **body** (#c6c6c5), **mute** (#9b9da2, never below 4.8 to 1).

**The one meaning rule.** A colour keeps its meaning through a whole course. If a picture needs another colour just to look lively, the picture is wrong.

**The label rule.** Colour never says anything alone. There is a word, a shape or a position too.

## Typography

**Display:** Familjen Grotesk, bold. **Body:** Atkinson Hyperlegible Next, made for telling similar letters apart. **Code:** JetBrains Mono. All self-hosted.

- **Display** (700, 37px on phones, 54px from 1000px): one per page.
- **Headline** (700, 28 to 34px): sections, with 72 to 88px of air above and 14px below.
- **Title** (700, 21 to 24px): subsections and steps.
- **Body** (400, 17px on 1.62): at most 680px wide.
- **Small** (14.5 to 15.5px, mute): facts, captions, tags. Nothing smaller in running text.
- **In between:** names of lessons, cards and labs sit from 18 to 30px in the display face. Pick a size that's already used nearby before adding one.

No small capitals, no labels above headings, no monospace outside of code and addresses.

## Layout

One column up to 1000px. From there a list of lessons on the left (282px), and from 1240px the contents of the lesson on the right (236px). Text stays at 680px and figures may use 780px.

On phones the left and right lists become a slim bar at the top: the section you're in, a strip that shows how far you are, and search. The home scene is staged a second time for phones, not shrunk.

A lesson's top is short on purpose: title, intro, one line of facts, the map of the lesson, first picture.

## Elevation & Depth

Depth is drawn, never blurred. A key or block has a flat side 4 to 6px high in the darker tone of its own colour (`box-shadow: 0 4px 0`). Soft shadows are only for things that float over the page: the panel on phones, the contents sheet, the note that explains a tag.

## Shapes

The unit is the isometric block. It is the logo, the stud, the step, the list marker and the icon base. Flat parts have soft corners: 8px for tags, 11px for keys, 14px for figures, 18px for labs. Small parts inside them go down to 3px, so a corner is never rounder than the thing around it. Full, half and outlined blocks stand for real world, a bit of both, and theory.

## Components

- **Squares** (`[data-tick]`, `src/scripts/ticks.ts`): the square in front of a lesson is a button. A tick means done, and a second press takes it back. The next lesson has a blue outline, never a filled square, because that would look finished. The link beside it covers the rest of the row.
- **Keys** (`.btn`, `.btn.quiet`): 46px high with a 4px side, and they move down when pressed. One blue key per view, naming what it does.
- **Pair** (`.pair`): a choice between two, sunk into a pit.
- **Walk**: one picture that changes from step to step. The current step's parts light up. Steps can be tapped, swiped or moved with the arrow keys.
- **Lab** (`Lab.astro`): block, challenge, stage, one line that says what's happening, controls, caption. The block turns blue when it's solved and the line becomes what you proved. See `docs/LABS.md`.
- **Section tag**: the small block and a word under a heading. The reason opens on tap, or on hover with a mouse.
- **Say it in an interview**: the recap at the end. Smaller heading, plain surface, no colour. It never competes with the lesson.
- **Check yourself**: the question, room for your own words, then the answer, then you say whether you had it.
- **Step number**: every lesson has one number, its place on the path. It’s in the square in front of the lesson, on the home page and on the course pages. Never number the lessons of one course on their own.
- **Number tiles**: at the top of a course page, the whole path as small numbers. That course’s are lit up and lead to their lessons. The others are grey and can’t be pressed. Finished ones are blue, and the next one has a ring if it belongs to that course.
- **Path**: a stage is a flight of steps, one per lesson. Solid is ready, dashed is planned, blue is done. The two-week interview route is one quiet line below the path.
- **Icons** (`src/draw/icons.ts`) and models (`src/draw/isles.ts`): built from `box` and `cyl` in `src/draw/iso.ts`. New ones too, so the angle and the light always match.

Motion says what changed. Things that travel move with `--inout`, things that appear use `--out`, under 300ms in the interface. Models only move while they're in view. With reduced motion nothing travels, and labs go step by step.

## Do's and Don'ts

### Do:
- **Do** draw one big picture per idea, with few words.
- **Do** put what happens first closest to the receiver.
- **Do** make every target at least 44px, and check at 390px and 1280px.
- **Do** say what the button does: “Send 6 packets”, not “Start”.

### Don't:
- **Don't** use glow, gradients, glass or a second accent.
- **Don't** use a card around everything. Space and tone separate things.
- **Don't** use a diagram where a sentence would do, or a lab where a picture would.
- **Don't** use em dashes in interface text.
