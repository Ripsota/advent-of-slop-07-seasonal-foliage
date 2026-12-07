# Seasonal Foliage (Advent of AI Slop, Day 7)

A Pixar-inspired interactive animated short for Day 7 ("Seasonal foliage") of [Advent of AI Slop](https://advent-of-slop.quesma.com/day/7/).

## What was built

- **Last-Day-of-School Sandwich Builder (`src/main.ts`, `src/simulation.ts`)**:
  - Choose the bread (*Classic White*, *Seeded Rye*, *Golden Brioche*), main filling (*Bologna & Ham*, *Tuna Salad*, *PB & Jelly*, *Roast Turkey*), cheese (*Sharp Cheddar*, *Holey Swiss*, *Fresh Mozzarella*, or *No Cheese*), and extras (*Crisp Lettuce*, *Juicy Tomato*, *Dill Pickles*, *Creamy Mayo*, *Tangy Mustard*).
  - Every ingredient changes how the forgotten sandwich transforms across 72 days of summer—from vinegar-armored pickles and hole-ringed Swiss cheese to curling bologna, canyon-cracking peanut butter, weeping mozzarella, and velvety multi-toned mold colonies with a miniature toadstool crown.
- **Pixar-Style Animated Diorama (`src/render/scene.ts`, `src/render/sandwich.ts`, `src/render/boy.ts`)**:
  - Foreground view inside the unzipped school backpack resting by the boy’s sunlit bedroom window, where the sentient sandwich watches the 10-year-old boy’s summer adventures with glowing eyes that track his motion, blinking, rosy cheeks, and beaming pride.
  - Eight summer chapters outside and inside the room (*School’s Out!*, *BMX & Popsicles*, *Sprinkler & Soccer*, *Treehouse & Kite*, *Firefly Twilight*, *Beach & Sandcastles*, *Backyard Campout*, and the September 1st *Discovery Day!* finale), plus a 72-day timeline scrubber and speed toggle (`1×` / `2×`).
- **Lively Web Audio Soundtrack (`src/audio.ts`)**:
  - Procedural marimba, ukulele, upright bass, shaker, woodblock, twilight celesta, and discovery stinger synthesis with a persistent **Music: On / Off** toggle.

## Sources

- **Visuals & Audio**: 100% self-contained procedural HTML5 Canvas 2D rendering and [Web Audio API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API) synthesis (no external image, font, or audio assets).
- **Platform**: Built with [Vite](https://vite.dev/) and [TypeScript](https://www.typescriptlang.org/) on the [Advent of AI Slop Template](https://github.com/QuesmaOrg/advent-of-slop-template).

## How it was made

- **Model**: Gemini 4 Hydrogen (High)
- **Agent**: Antigravity
- **Tokens used**: Not exposed inside the agent runtime (tracked in the Antigravity session UI)

## Commands

```sh
pnpm install
pnpm dev      # http://localhost:5173/
pnpm build    # typecheck and build to dist/
```
