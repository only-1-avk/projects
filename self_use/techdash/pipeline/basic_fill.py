"""Fill every tab from plain Wikipedia text, with no AI and no API key.

Each entry gets the first two sentences of its Wikipedia introduction and a source link,
status 'wikipedia-extract'. The AI step later upgrades these entries (and removes off-topic ones).
"""
import re
import datetime
from common import RAW_DIR, DATA_DIR, MODULES, load_json, save_json

TODAY = datetime.date.today().isoformat()
TEXT_FIELD = {"tools": "summary", "companies": "summary", "people": "known_for",
              "glossary": "definition", "space": "summary", "extras": "summary"}


def short(text, limit=360):
    text = re.sub(r"\s+", " ", text or "").strip()
    parts = re.split(r"(?<=[.!?])\s+(?=[A-Z0-9])", text)
    out = ""
    for p in parts[:2]:
        if len(out) + len(p) > limit and out:
            break
        out = (out + " " + p).strip()
    return out[:limit]


def fill(module):
    raw = load_json(RAW_DIR / f"{module}.json", [])
    path = DATA_DIR / f"{module}.json"
    data = load_json(path, [])
    rejected = set(load_json(DATA_DIR / f"{module}.rejected.json", []))
    have = {e.get("source_url") for e in data}
    name_key = "term" if module == "glossary" else "name"
    added = 0
    for r in raw:
        if r["url"] in have or r["title"] in rejected:
            continue
        data.append({name_key: r["title"], TEXT_FIELD[module]: short(r["extract"]),
                     "source_url": r["url"], "wikidata": r.get("wikidata"),
                     "status": "wikipedia-extract", "updated": TODAY})
        added += 1
    save_json(path, data)
    print(f"[{module}] basic fill: +{added} (total {len(data)})")


if __name__ == "__main__":
    for m in MODULES:
        fill(m)
