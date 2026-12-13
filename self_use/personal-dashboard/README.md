# Personal Life Bible

A zero-build, no-install personal dashboard with six deep modules:

| Tab | File | Contents |
|---|---|---|
| 🧠 Science | `data/science.json` | Mental models, Kahneman, cognitive biases, physics, maths, biology, earth & space |
| ⚖️ Law & Gov | `data/government.json` | India tax slabs (FY 2026-27), ITR, GST, TDS, rights, RTI, schemes, processes, 6-country comparison |
| 💰 Finance | `data/finance.json` | Order of operations, 50/30/20, Rule of 72, investments, insurance, Housel, RBI/SEBI, business basics |
| 🏠 Necessities | `data/necessities.json` | Home, car, bike buying checklists; term, health and motor insurance |
| 🫀 Body & Mind | `data/body.json` | Medical disclaimer, body systems, sleep, focus, brain tuning, mental health, symptom lookup |
| 🏔️ Elite Mindset | `data/elite.json` | 17 canonical frameworks + a quotes wall |

Pure HTML + CSS + vanilla JavaScript. No React, npm, bundler or build step.

## Run it

Browsers block `fetch()` on `file://`, so serve the folder with any tiny local server:

```bash
cd personal-dashboard
python -m http.server 8000      # or: npx serve
```

Then open **http://localhost:8000**

(If you double-click `index.html` the app shows a clear message with this same command instead of failing silently.)

## Features

- **Highlighting** — select text inside a card; a small toolbar with yellow / green / pink dots appears. Click a dot to save. Click an existing highlight to remove it. The 🖊 button in the header opens a drawer listing all highlights with "Go to card".
- **Dark / light mode** — toggle top right; remembered across sessions (defaults to your OS preference).
- **Search** — instant filter across the current module (title, tags, body, action box). Press **/** anywhere to focus search, **Esc** to clear. Click any tag to search by it.
- **Module tabs** — each loads its JSON on click; the URL hash (`#finance`) is deep-linkable and the last module is remembered.
- **Responsive** and print-friendly; sticky glass header; footer disclaimer on every page.
- **Privacy** — highlights and theme live only in your browser's `localStorage`. Nothing is sent anywhere. (The only external request is the Inter font from Google Fonts; the app falls back to system fonts offline.)

## Editing the content

Every data file is `{ "title", "subtitle", "cards": [ ... ] }`. A card is:

```json
{
  "id": "unique-slug",
  "title": "Card title",
  "tags": ["tag1", "tag2"],
  "body": "<p>HTML allowed here.</p>",
  "so_what": "Specific action I can take today."
}
```

Useful classes inside `body`: `formula`, `example`, `bites` ("where this bites you"), `verify`, `disclaimer`; tables are auto-wrapped for scrolling. Keep `id`s stable — saved highlights are keyed to them.

## A note on accuracy

Government/tax numbers change. Income-tax slab facts were re-checked against current sources on **7 Dec 2026** (new regime FY 2026-27: ₹4 lakh nil, 87A rebate to ₹12 lakh, ₹75,000 standard deduction; Income-tax Act 2025 in force from 1 Apr 2026). Other government cards carry a "Last verified" line stating their reference date and an official link — **re-check on the official site before acting**. The 6-country table is rounded and approximate. Nothing here is legal, tax, financial or medical advice.

## File structure

```
personal-dashboard/
├── index.html
├── README.md
├── css/style.css
├── js/app.js
├── js/highlight.js
└── data/ science.json  government.json  finance.json  necessities.json  body.json  elite.json
```
