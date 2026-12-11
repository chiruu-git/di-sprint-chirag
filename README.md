# Annapoorna Tiffin Centre

A lightweight daily lunch ordering page and live kitchen count board for a fictional Mysuru tiffin service.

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
- Shows confirmed office orders and separate veg, non-veg, and total box counts per kitchen.
- Saves today's orders in that browser's local storage. This demo has no shared server database, so separate devices do not sync.
- Includes the supplied sample day: Kitchen A receives 70 veg and 20 non-veg boxes; Kitchen B receives 15 veg boxes. The Law College order at 10:04 AM is excluded.

Kitchen assignment is selected by the office placing its order. The sample uses Kitchen A for Hebbal and Hospital Admin, and Kitchen B for Saraswathipuram.

## Tests

`npm test` checks the 9:59 AM acceptance, the 10:00 AM and 10:04 AM rejections, kitchen totals, order validation, and the India Standard Time cutoff across device timezones.

## Deploy to GitHub Pages

Push this repository to GitHub on `main` or `master`, then enable GitHub Pages with **GitHub Actions** as the build and deployment source in the repository's Pages settings. The workflow in `.github/workflows/deploy.yml` runs the tests on every push; only a passing run deploys the site. The Pages job publishes the repository root as a static site. GitHub displays the live URL in the workflow's `github-pages` environment after the first successful run.

## Pitch

See [`pitch.pdf`](pitch.pdf) for the one-page product pitch and impact estimate.
