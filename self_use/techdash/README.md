# TechDash: User Guide

A free, static dashboard of the technology world, from stone tools to quantum computing, agentic AI and space. It runs in any browser, with no server.

## Open it
Double-click `docs/index.html`. Or host it free on GitHub Pages (see BUILD_GUIDE.md).

## Tabs
| Tab | What you get |
|---|---|
| Tech Tree | Collapsible tree of all technology branches. Click any node for what it is, hardware used, software used and a worked example. Use the search box and branch chips to filter. |
| Tools & Hardware | Capacitors, RAM, HDD, GPUs, quantum chips, languages, architectures, methods: specs, made of, uses. |
| Companies | Grouped by revenue size, with owner, CEO/CFO, how the money flows. |
| People | Inventors, founders and scientists, what they built and how they made money. |
| Glossary & Standards | Terms, standards (ISO, IEEE, RFC), laws, SOPs, methods. |
| Space | Missions, spacecraft, agencies, space companies. |
| Extras | Awards, events, failures, funding, comparisons, news. |
| Supply Chains | Step-by-step flows (semiconductors, smartphones, cloud and AI, EVs, space) with companies, how each step earns, and retail / bulk / government money flow. Hand-written, status seed-needs-review. |

Only the Tech Tree comes pre-filled. The other tabs fill up when you run the update pipeline (BUILD_GUIDE.md, step 6).

## Highlights and notes (My Notes tab)
- Open any topic or card, select a line of text, then pick a highlight colour (yellow, green, pink) or **Add note**.
- Tap a highlight any time to read or edit its note, or remove it. Highlights with notes have an underline.
- **My Notes** lists everything, with search and an **Open** button that jumps back to the place.
- Saved in this browser only. Use **Export** to back up (and **Import** to restore or move to another device).
- Limit: select text inside one line or paragraph. If the entry text itself changes after a data update, a highlight whose text no longer exists stays in My Notes but will not show on the page.

## How to read the labels
- `ai-draft`: written by the free AI from a Wikipedia summary. Treat as a starting point and verify.
- `reviewed`: you checked it and changed the status in `data/*.json`.
- Money numbers for companies come from SEC EDGAR filings, not from the AI. Companies outside the US have no revenue until you add them by hand.

## Updating with new tech
1. Run `python pipeline/collect.py` to fetch new titles from Wikipedia lists.
2. Run `python pipeline/enrich.py` to let Gemini write entries (free daily limit applies).
3. Run `python pipeline/build_js.py` and refresh the page.
Or enable the GitHub Action to do this weekly.

## Limits you should know
- The tree seed was written from model knowledge and needs review. Latest chips and AI models change fast.
- Public information only. Nothing here is secret or insider data.
- It is not "complete" on day one. Counts are shown on the page, and coverage grows every pipeline run.
