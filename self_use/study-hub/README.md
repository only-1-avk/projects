# Study Hub v2.2

Open `index.html` in any browser. No install, no server, no build step.

- Plan: 3 phases, 19 Dec 2026 to 28 Mar 2027, about 5 units a week. A unit is one module day, written `W1.D2`.
- No start date and no current-date logic: **Next up** shows the first unit you have not finished.
- Calendar, phases, Phase 3 drills, routine, rules and job track live in `data/schedule.js`.
- Progress and notes are saved in this browser (`localStorage` key `studyhub.v1`, same as v1, so old ticks carry over). Use Progress > Export to back up.
- `node tools/check-integrity.js` checks resource ids, blocks, schedule, skills and glossary.
- `node tools/check-links.js` opens every link and lists dead ones (run it on your own computer).
- Keyboard: `/` search, `n` next up, `p` plan, `c` calendar, `j`/`k` next/previous unit, `?` all shortcuts.
- v2.1 (18 Dec 2026): gaps from a job-listing check added as "B+" add-on blocks (Django/DRF, MCP and AI coding tools, Kubernetes on kind with Helm, Azure awareness, LangGraph, LoRA). Redis, Celery and Kafka builds in W5 are trimmed to Aware level and shown as optional. See `trim` and `addons` in `data/schedule.js`.
- v2.2 (19 Dec 2026): verification track: Hypothesis property tests (W4.D3), spec-first AI coding (W5.D3), formal verification awareness with TLA+ and Lean (Phase 3, P3-4).
