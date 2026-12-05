# Brain Garden

A focus timer where every finished session grows a plant, and your plants dig up clues to a buried secret.

## Features
- 25 or 50 minute focus sessions
- Four plant types drawn in SVG, including a rare glowbloom
- Longer sessions give better odds of the glowbloom (28% instead of 10%)
- A three-clue mystery that unlocks as your garden grows
- Your garden is saved in the browser, with no account needed

## How it works
- **One number per plant.** A seeded random generator draws each plant, so only the seed is stored.
- **Clock-based timer.** Remaining time is calculated from the end time, so a throttled background tab does not make it drift.

## Run locally
```bash
npm install
npm run dev
```
Open http://localhost:3000. In development, sessions last 10 or 20 seconds.

## Stack
Next.js, TypeScript, Tailwind CSS, deployed on Vercel

## Limitations
- The garden lives in `localStorage`, so it stays on one browser and can be edited by the user.
- A running timer is lost if the page is refreshed or closed.

## Roadmap
- [ ] UI polish
- [ ] Shareable garden link
- [ ] Keep the timer running after a refresh