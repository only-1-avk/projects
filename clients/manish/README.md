# Manish: rent agreement lead website

A static site. No server, no database, no build step, no outside scripts.

- Open locally: open `site/index.html` in a browser.
- Change the phone, email, service list or fees: edit `site/config.js` only.
- Change wording in English, Hindi or Hinglish: edit `site/i18n.js`.
- Test: `node --test "tests/*.test.js"` from this folder.
- Publish: push to `main`. `.github/workflows/manish-pages.yml` runs the tests, then publishes only `site/`.

## Stamp duty rule used

Maharashtra leave and licence, up to 60 months:

`0.25% x (total rent for the period + 10% yearly interest on refundable deposit x years + non-refundable deposit)`, minimum Rs 100. A part year counts as a full year.

Registration fee Rs 1,000 (urban) or Rs 500 (rural). Document handling charge Rs 300.

Six cases were matched with the [government calculator](https://leaveandlicense.igrmaharashtra.gov.in/Fees/calculator_sd) on 27 December 2026. They are in `tests/calc.test.js`. Check again whenever the government changes its charges.

## Before it goes live on the real domain

1. Add the email in `site/config.js` and set `sample: false`.
2. Remove the `noindex` line in `site/index.html`.
3. Manish confirms the service list, the Rs 1,000 fee for each service and the document list.
4. Move to hosting that allows business sites. GitHub Pages is for the sample only.
