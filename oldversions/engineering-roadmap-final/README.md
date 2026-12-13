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

Settings (gear icon) > Week 1 starts on. Default is Monday 23 Nov 2026. Choose a Monday to keep the Mon-Sun labels aligned with the calendar.

## The four modes

| Mode | When | Hours |
| --- | --- | --- |
| 1. Core Engineering & AI | Mon-Fri 6:00-9:00 AM | 15 |
| 2. Databases & Caching | Daily, office hours | 7 |
| 3. Engineering Practice & Interviews | Mon-Fri 8:00-10:00 PM | 10 |
| 4. Career & Professional Growth | Daily 11:00 PM-12:00 AM | 7 |

## Daily plan

Select a week in the left rail, then choose **Day 1** through **Day 7**. The Daily plan shows that day's date and all four scheduled time blocks. Weekly tasks are spread across each mode's scheduled days; ticking an item in the daily view updates the same progress used by the weekly mode tabs.

Every scheduled day also receives a learning method or a consolidation action, so a weekly mode with fewer checkbox tasks does not leave empty study days. Weekends intentionally keep the two originally scheduled daily modes, while the other two remain catch-up/rest time.

Run `node tools/audit-curriculum.js` to verify the 13-week structure, required mode content, daily task placement, and Coverage week references after editing curriculum data.
