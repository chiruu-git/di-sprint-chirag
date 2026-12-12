# Annapoorna Tiffin Centre

A lightweight two-page daily lunch ordering app for a fictional Mysuru tiffin service: offices place orders on one page and kitchens read today's live counts on another.

**Live app:** [chiruu-git.github.io/di-sprint-chirag](https://chiruu-git.github.io/di-sprint-chirag/)

**Kitchen view:** [Today’s kitchen counts](https://chiruu-git.github.io/di-sprint-chirag/kitchen.html)

## Run locally

Requires Node.js 20 or newer. No install step or third-party runtime dependencies are needed.

```sh
npm test
npm start
```

Then open [http://localhost:4173](http://localhost:4173).

## Pages

- **Office orders:** [index.html](index.html) for entering an office, kitchen, and veg/non-veg quantities.
- **Kitchen counts:** [kitchen.html](kitchen.html) for today's kitchen totals, capacity use, and the office-by-office roll-up.

Use the page navigation to move between the two views. Both pages read the same browser-local order list, so they stay in sync in tabs on the same browser. The demo has no shared server database, so separate devices do not sync.

## Project layout

- `assets/css/` contains the page styles.
- `assets/js/` contains the browser code for office orders and kitchen counts.
- `src/` contains shared order rules and browser storage helpers.
- `test/` contains automated tests.
- `scripts/` contains the local development server.
- `.github/workflows/` contains the test and Pages deployment workflow.

The two HTML entry pages and `pitch.pdf` stay at the repository root for the GitHub Pages site and sprint submission.

## What it does

- Accepts an office name, Kitchen A or B, and whole-box veg/non-veg quantities.
- Enforces the 10:00 AM cutoff in Mysuru time (Asia/Kolkata), regardless of the device timezone. An order at exactly 10:00 AM IST is rejected.
- Caps accepted orders at 250 boxes per day across Kitchen A and Kitchen B. If an order would exceed the remaining capacity, the full order is rejected with the number of boxes still available; ordering closes when the cap is reached.
- Shows confirmed office orders and separate veg, non-veg, and total box counts per kitchen on the kitchen page.
- Saves today's orders in that browser's local storage. On the kitchen page, use **Reset today’s orders** below the roll-up to clear today's data in this browser; a confirmation appears first, and the cleared state remains after reload. Resetting one browser does not clear another.
- Includes the supplied sample day: Kitchen A receives 70 veg and 20 non-veg boxes; Kitchen B receives 15 veg boxes. The Law College order at 10:04 AM is excluded.

The 250-box limit is therefore local to one browser and cannot prevent overbooking across separate offices or simultaneous devices. A real service rollout needs a shared backend that reserves capacity atomically. No per-kitchen limit is assumed because the kitchen split of the 250-box plan was not specified.

Kitchen assignment is selected by the office placing its order. The sample uses Kitchen A for Hebbal and Hospital Admin, and Kitchen B for Saraswathipuram.

## Tests

`npm test` checks the cutoff, kitchen totals, order validation, exact capacity fill, over-capacity rejection, and closing when all 250 boxes are allocated.

## Estimated client benefit

Assume 25 operating days in a month. At one wrong-count day in 20, that is `25 / 20 = 1.25` affected days monthly. At 15 boxes per affected day, about `1.25 × 15 = 18.75` boxes (roughly 19) are affected each month. At Rs 80 per wasted box, the upper-bound exposure is `18.75 × Rs 80 = Rs 1,500/month`, or `Rs 1,500 × 12 = Rs 18,000/year`. This is not a guaranteed saving: the brief combines boxes that are short and boxes that are wasted, so the actual avoidable waste cost may be lower. No time-saved estimate is claimed because the time spent on manual counting was not provided.

## Deploy to GitHub Pages

GitHub Pages is configured to publish with **GitHub Actions**. The workflow in `.github/workflows/deploy.yml` runs tests on every push; a passing push to `main` or `master` deploys the repository root as a static site. The live app is linked above.

## Pitch

See [`pitch.pdf`](pitch.pdf) for the three-slide pitch covering the problem, solution, and estimated client value.
