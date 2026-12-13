> Beginners: read START-HERE.txt instead. This file is the advanced/manual version.

# TechDash: Build Guide

## 0. What you need
- Python 3.10+ (`python --version`)
- A free GitHub account (for hosting and weekly updates)
- A free Gemini API key from Google AI Studio (aistudio.google.com/apikey)

## 1. Preview locally
Open `docs/index.html` in a browser. The tree works immediately.

## 2. Install pipeline dependency
```
pip install -r requirements.txt
```

## 3. Set your API key
Mac/Linux: `export GEMINI_API_KEY=your_key`
Windows (PowerShell): `$env:GEMINI_API_KEY="your_key"`
Optional: `GEMINI_MODEL` (default in `pipeline/config.json`). Google renames free models often, so check the current free model name in AI Studio and set it if calls fail with 404.

## 4. Fill a module (one at a time)
```
python pipeline/collect.py tools
python pipeline/enrich.py tools
python pipeline/build_js.py
```
Repeat with `companies`, `people`, `glossary`, `space`, `extras`.
For company money: `python pipeline/sec_revenue.py` (needs a `ticker` on the entries; edit `data/companies.json` or add tickers to the seeds).

## 5. Expand the tree
```
python pipeline/enrich.py --expand-tree f-stone
```
This asks Gemini for new child nodes under that tree node and merges them. Review them, then rebuild with `build_js.py`.

## 6. Host free on GitHub Pages
1. Create a GitHub repo and push this folder.
2. Settings -> Pages -> Deploy from branch -> `main` -> folder `/docs`.
3. Settings -> Secrets and variables -> Actions -> add secret `GEMINI_API_KEY`.
4. The workflow `.github/workflows/update.yml` runs weekly (and on demand) and commits new data.

## 7. Free-limit tips
- `MAX_CALLS_PER_RUN` in `pipeline/config.json` caps API calls per run (default 150). Raise it only if your free quota allows.
- Each entry costs one API call. Thousands of entries take many days on the free tier. That is expected.
- Pipeline skips entries already in `data/*.json`, so you can stop and restart any time.

## 8. Add a new module
1. Add its sources in `pipeline/config.json` (Wikipedia list pages or categories) and its fields in `schemas`.
2. Add it to `MODULES` in `docs/app.js`.
3. Run collect, enrich, build_js.

## 9. Troubleshooting
- Page blank: open the browser console; most likely a JSON/JS syntax error in a data file. Re-run `build_js.py`.
- `404` from Gemini: wrong model name; set `GEMINI_MODEL`.
- `429`: free quota reached; wait or lower `MAX_CALLS_PER_RUN`.
- Wikipedia returns nothing: a list page name changed; edit `pipeline/config.json`.
- Pipeline was written without internet access in the build sandbox, so report any error text and it can be fixed quickly.

## 10. Restarting with an AI after limits reset
Paste the restart prompt from `PROJECT_MEMORY.md`.
