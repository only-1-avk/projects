# MakeMyAggrement: rent agreement lead website

- `site/` page sources. `site/config.js` holds the phone, email, services and fees. Wording is in `site/i18n.js` and `site/guide-text.js`.
- `build.js` makes one page per language, plus the help guide, search details and sitemap, into `dist/`. No installs needed.
- `server/worker.js` saves leads and runs the login. `server/schema.sql` is the database. `admin/` is the private page.

| Task | Command (from this folder) |
|---|---|
| Try everything on this computer | `node build.js cloudflare; node server/local.js` |
| Test | `node --test "tests/*.test.js"` |
| Build the GitHub sample | `node build.js github` |

## Where it runs

- Sample: pushed to `main`, then `.github/workflows/manish-pages.yml` tests and publishes it to GitHub Pages.
- Full site with lead storage: Cloudflare Pages project `makemyaggrement`, D1 database `makemyaggrement-leads` (binding `DB`). `server/upload.js` sends the built files, then a deployment is created with `_worker.js`, `_headers` and `_routes.json`.
- The team chooses the admin password through a one-time setup link. Only a salted hash is stored. If the password is lost, put a new `setup` row (`expiry-ms:sha256-of-code`) in the `admin` table and send a new link.

## Stamp duty rule used

Maharashtra leave and licence, up to 60 months:

`0.25% x (total rent for the period + 10% yearly interest on refundable deposit x years + non-refundable deposit)`, minimum Rs 100. A part year counts as a full year.

Registration fee Rs 1,000 (urban) or Rs 500 (rural). Document handling charge Rs 300.

Six cases were matched with the [government calculator](https://leaveandlicense.igrmaharashtra.gov.in/Fees/calculator_sd) on 27 December 2026. They are in `tests/calc.test.js`. Check again whenever the government changes its charges.

## Before it goes live on the real domain

1. Add the email in `site/config.js` and set `sample: false`.
2. Build with `SITE_URL=https://makemyaggrement.in/ INDEX=1`, which opens the pages to Google, and connect the domain to the Cloudflare project.
3. The team confirms the service list, the fee for each service and the document list.
