# Annapoorna Tiffin Centre

A two-page lunch ordering demo for a fictional Mysuru tiffin service. Offices submit orders before the cutoff; the kitchen page calculates today's totals by kitchen.

**Office orders:** [Open the live order page](https://chiruu-git.github.io/di-sprint-chirag/)

**Kitchen counts:** [Open today's kitchen page](https://chiruu-git.github.io/di-sprint-chirag/kitchen.html)

## Client problem

Offices currently send lunch orders by WhatsApp until 10:00 AM. Late messages are handled inconsistently, and the manager manually counts the orders and phones two kitchens. The client reports a wrong count about 1 day in 20, with around 15 boxes short or wasted on those days. Each wasted box costs about Rs 80. The kitchens together prepare 250 lunch boxes a day.

## What the app does

- Provides a dedicated page for offices to enter their name, assigned kitchen, and whole-box veg and non-veg quantities.
- Enforces the 10:00 AM cutoff in code using Mysuru time (`Asia/Kolkata`). Orders at exactly 10:00 AM and later are rejected.
- Applies a combined 250-box daily capacity across the two kitchens. An order that exceeds the remaining capacity is rejected in full.
- Provides a separate kitchen page with live veg, non-veg, and total box counts by kitchen, plus an office-by-office roll-up.
- Includes a sample day on the kitchen page. The 10:04 AM Law College order is excluded as late.

## Before and demo behavior

| Measure | Client baseline | Demo behavior |
| --- | --- | --- |
| Daily production | 250 boxes across two kitchens | Caps the day's orders at 250 boxes across both kitchens in this browser |
| Order cutoff | WhatsApp orders due by 10:00 AM; late acceptance varies | Code accepts before 10:00 AM IST and rejects at or after 10:00 AM |
| Kitchen count | Manager counts by hand and calls kitchens | Calculates separate totals from confirmed orders |
| Wrong-count frequency | About 1 day in 20 | No operational after-measure yet; the demo replaces manual addition with computed totals |
| Boxes affected | About 15 short or wasted on a wrong-count day | No after-measure yet; the kitchen page displays the accepted quantities |
| Cost | Rs 80 per wasted box | Potential exposure is estimated below; savings are not measured or guaranteed |

## Potential client value

The brief does not give monthly operating days, so this estimate assumes **25 operating days per month**:

1. `25 operating days ÷ 20 = 1.25` wrong-count days per month.
2. `1.25 days × 15 boxes = 18.75` boxes affected per month, or about 19.
3. `18.75 boxes × Rs 80 = Rs 1,500` per month in potential waste-cost exposure.
4. `Rs 1,500 × 12 = Rs 18,000` per year at the same rate.

This is an upper-bound exposure, not a promised saving. The brief combines boxes that are short with boxes that are wasted; only wasted boxes incur the stated Rs 80 cost. The app has not been used in live operations, so any reduction in errors or waste remains unmeasured.

## How to use it

### Live demo

1. Open the [office order page](https://chiruu-git.github.io/di-sprint-chirag/).
2. Enter an office name, choose Kitchen A or B, set veg and/or non-veg quantities, then confirm before 10:00 AM IST.
3. Open the [kitchen counts page](https://chiruu-git.github.io/di-sprint-chirag/kitchen.html) to see the order totals.
4. After 10:00 AM, ordering is closed. Use **Load sample day** on the kitchen page to demonstrate the on-time example, then **Reset today's orders** to clear today's browser data.

### Run locally

Requires Node.js 20 or newer. There are no third-party runtime dependencies.

```sh
npm start
```

Open [http://localhost:4173](http://localhost:4173). Run the automated checks with:

```sh
npm test
```

## Demo limitation

Orders are stored in the current browser's local storage. The two pages sync when opened in tabs on the same browser, but separate office and kitchen devices do not share data. The 250-box cap is also local to that browser. A live service needs a shared database or backend, with the cutoff and capacity enforced server-side and capacity updates handled atomically.

Kitchen assignment is selected on the order form. For the sample day, Hebbal and Hospital Admin are assigned to Kitchen A; Saraswathipuram is assigned to Kitchen B. The brief does not specify a per-kitchen capacity split, so the demo uses one combined 250-box cap.

## Tests and deployment

`npm test` covers the 10:00 AM cutoff, kitchen totals, order validation, and the combined daily capacity. The workflow at `.github/workflows/deploy.yml` runs tests on every push and deploys passing changes on `main` or `master` to GitHub Pages.

## AI tools used

OpenAI Codex was used as an AI coding assistant for implementation and revisions, and to help draft the project documentation and pitch. The Node.js test suite and GitHub Actions workflow run the automated checks.

## Project layout

- `index.html` and `kitchen.html`: the office and kitchen page entry points.
- `assets/css/`: page styling.
- `assets/js/`: browser behavior for each page.
- `src/`: shared order rules and browser storage helpers.
- `test/`: automated tests.
- `scripts/`: local development server.
- `.github/workflows/`: CI and GitHub Pages deployment.
- `pitch.pdf`: three-slide pitch covering the problem, solution, and estimated value.
