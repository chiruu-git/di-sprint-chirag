# Annapoorna Tiffin Centre

A lightweight daily lunch ordering page and live kitchen count board for a fictional Mysuru tiffin service.

**Live app:** [chiruu-git.github.io/di-sprint-chirag](https://chiruu-git.github.io/di-sprint-chirag/)

## Run locally

Requires Node.js 20 or newer. No install step or third-party runtime dependencies are needed.

```sh
npm test
npm start
```

Then open [http://localhost:4173](http://localhost:4173).

## What it does

- Accepts an office name, Kitchen A or B, and whole-box veg/non-veg quantities.
- Enforces the 10:00 AM cutoff in Mysuru time (Asia/Kolkata), regardless of the device timezone. An order at exactly 10:00 AM IST is rejected.
- Caps accepted orders at 250 boxes per day across Kitchen A and Kitchen B. If an order would exceed the remaining capacity, the full order is rejected with the number of boxes still available; ordering closes when the cap is reached.
- Shows confirmed office orders and separate veg, non-veg, and total box counts per kitchen.
- Saves today's orders in that browser's local storage. This demo has no shared server database, so separate devices do not sync.

The 250-box limit is therefore local to one browser and cannot prevent overbooking across separate offices or simultaneous devices. A real service rollout needs a shared backend that reserves capacity atomically. No per-kitchen limit is assumed because the kitchen split of the 250-box plan was not specified.
- Includes the supplied sample day: Kitchen A receives 70 veg and 20 non-veg boxes; Kitchen B receives 15 veg boxes. The Law College order at 10:04 AM is excluded.

Kitchen assignment is selected by the office placing its order. The sample uses Kitchen A for Hebbal and Hospital Admin, and Kitchen B for Saraswathipuram.

## Tests

`npm test` checks the cutoff, kitchen totals, order validation, exact capacity fill, over-capacity rejection, and closing when all 250 boxes are allocated.

## Deploy to GitHub Pages

GitHub Pages is configured to publish with **GitHub Actions**. The workflow in `.github/workflows/deploy.yml` runs tests on every push; a passing push to `main` or `master` deploys the repository root as a static site. The live app is linked above.

## Pitch

See [`pitch.pdf`](pitch.pdf) for the one-page product pitch and impact estimate.
