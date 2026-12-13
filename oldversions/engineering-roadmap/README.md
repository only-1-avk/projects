# Engineering Roadmap (local dashboard)

A 13-week learning system with four study modes, one week on screen at a time.
Plain HTML, CSS and JavaScript. No server, no build step, no install.

## Open it

- **File manager:** double-click `index.html`.
- **VS Code:** open this folder, right-click `index.html`, choose *Open with Live Server* (optional extension), or just *Reveal in File Explorer* and double-click it.

Progress is saved in your browser's local storage. Keep using the same browser.
Use **Settings > Export progress** now and then as a backup.

## Folder map

| Path | What it is |
| --- | --- |
| `index.html` | The page |
| `css/style.css` | Look and layout |
| `js/app.js` | All behaviour (navigation, calendar, progress) |
| `data/meta.js` | Modes, times, phases, start date, default review checklist |
| `data/w01.js` ... `w13.js` | One file per week: the whole curriculum |
| `data/audit.js` | Coverage sheet: every skill, where it is taught, Excel vs added |
| `tools/check-links.js` | Optional link checker (`node tools/check-links.js`) |

## Edit the content

Open `data/wNN.js`. Each week has: `objectives`, `deliverable`, and four modes
(`m1` to `m4`) with `focus`, `learn`, `how`, `do` (tick-able tasks), `links`;
Mode 3 also has `project`, `interview` and `behavioural`.
Save the file and refresh the browser. Ticked tasks are matched by position, so
if you reorder tasks in a week, that week's old ticks may land on different items.

## Change the start date

Settings (gear icon) > Week 1 starts on. Default is Monday 23 Nov 2026.

## The four modes

| Mode | When | Hours |
| --- | --- | --- |
| 1. Core Engineering & AI | Mon-Fri 6:00-9:00 AM | 15 |
| 2. Databases & Caching | Daily, office hours | 7 |
| 3. Engineering Practice & Interviews | Mon-Fri 8:00-10:00 PM | 10 |
| 4. Career & Professional Growth | Daily 11:00 PM-12:00 AM | 7 |
