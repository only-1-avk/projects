"""Collect candidate titles and intro text from Wikipedia list pages.

Usage:  python pipeline/collect.py tools        (one module)
        python pipeline/collect.py all
Writes pipeline/raw/<module>.json  (a list of {title, extract, wikidata, url}).
Existing raw items are kept, so reruns only add new ones.
"""
import sys
import requests
from common import CONFIG, RAW_DIR, MODULES, headers, load_json, save_json, polite_sleep

API = "https://en.wikipedia.org/w/api.php"


def api(params):
    params = dict(params, format="json", formatversion="2")
    r = requests.get(API, params=params, headers=headers(), timeout=30)
    r.raise_for_status()
    return r.json()


def links_of_page(title):
    """Article links (namespace 0) found on a list/outline page."""
    data = api({"action": "parse", "page": title, "prop": "links"})
    if "error" in data:
        print(f"  ! page not found: {title}")
        return []
    return [l["title"] for l in data["parse"]["links"] if l.get("ns") == 0 and l.get("exists", True)]


def members_of_category(cat):
    titles, cont = [], {}
    while True:
        data = api({"action": "query", "list": "categorymembers", "cmtitle": cat,
                    "cmlimit": "500", "cmnamespace": "0", **cont})
        titles += [m["title"] for m in data["query"]["categorymembers"]]
        if "continue" not in data:
            break
        cont = data["continue"]
    return titles


def intro_extracts(titles, on_batch=None):
    """Fetch intro text for titles, 20 per request. Calls on_batch(dict) after each request batch."""
    total = len(titles)
    for i in range(0, total, 20):
        batch = titles[i:i + 20]
        out = {}
        cont = {}
        while True:
            data = api({"action": "query", "prop": "extracts|pageprops", "exintro": "1",
                        "explaintext": "1", "exlimit": "20", "ppprop": "wikibase_item",
                        "titles": "|".join(batch), "redirects": "1", **cont})
            for p in data["query"]["pages"]:
                if p.get("missing"):
                    continue
                prev = out.get(p["title"], ("", None))
                text = p.get("extract") or prev[0]
                wd = (p.get("pageprops") or {}).get("wikibase_item") or prev[1]
                out[p["title"]] = (text, wd)
            if "continue" not in data:
                break
            cont = data["continue"]
        print(f"  fetched {min(i + 20, total)}/{total}", flush=True)
        if on_batch:
            on_batch(out)
        polite_sleep(0.3)


def collect(module):
    src = CONFIG["sources"][module]
    path = RAW_DIR / f"{module}.json"
    raw = load_json(path, [])
    have = {r["title"] for r in raw}
    titles = []
    for page in src.get("pages", []):
        print(f"[{module}] page: {page}")
        try:
            titles += links_of_page(page)[: CONFIG["MAX_ITEMS_PER_PAGE"]]
        except Exception as e:  # keep going if one page fails
            print(f"  ! error: {e}")
        polite_sleep(1)
    for cat in src.get("categories", []):
        print(f"[{module}] category: {cat}")
        try:
            titles += members_of_category(cat)
        except Exception as e:
            print(f"  ! error: {e}")
    new_titles = [t for t in dict.fromkeys(titles) if t not in have]
    print(f"[{module}] {len(new_titles)} new titles")
    def add(batch):
        for title, (text, wd) in batch.items():
            if not text or len(text) < 40:
                continue
            raw.append({"title": title, "extract": text[:2500], "wikidata": wd,
                        "url": "https://en.wikipedia.org/wiki/" + title.replace(" ", "_")})
        save_json(path, raw)   # saved after every batch: Ctrl+C is safe

    intro_extracts(new_titles, add)
    save_json(path, raw)
    print(f"[{module}] raw total: {len(raw)}")


if __name__ == "__main__":
    arg = sys.argv[1] if len(sys.argv) > 1 else "all"
    for m in (MODULES if arg == "all" else [arg]):
        collect(m)
