"""Turn raw Wikipedia summaries into structured entries with the free Gemini API.

Usage:
  python pipeline/enrich.py tools            enrich one module
  python pipeline/enrich.py all              enrich every module
  python pipeline/enrich.py --expand-tree f-stone    ask for new child nodes under a tree node
  add --dry-run to test without calling the API

Env: GEMINI_API_KEY (required), GEMINI_MODEL (optional).
Progress is saved after every item, so you can stop and restart.
"""
import json
import re
import sys
import datetime
import requests
from common import (CONFIG, RAW_DIR, DATA_DIR, MODULES, load_json, save_json,
                    polite_sleep, env)

MODEL = env("GEMINI_MODEL", CONFIG["gemini_model_default"])
KEY = env("GEMINI_API_KEY")
URL = f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent"
TODAY = datetime.date.today().isoformat()


class QuotaStop(Exception):
    pass


def call_gemini(prompt):
    body = {"contents": [{"parts": [{"text": prompt}]}],
            "generationConfig": {"temperature": 0.2, "responseMimeType": "application/json"}}
    r = requests.post(URL, params={"key": KEY}, json=body, timeout=90)
    if r.status_code == 429:
        raise QuotaStop("Gemini free quota reached (429). Try again later.")
    if r.status_code == 404:
        raise SystemExit(f"Model '{MODEL}' not found. Set GEMINI_MODEL to a current free model.")
    r.raise_for_status()
    text = r.json()["candidates"][0]["content"]["parts"][0]["text"]
    text = re.sub(r"^```(?:json)?|```$", "", text.strip(), flags=re.M).strip()
    return json.loads(text)


def entry_prompt(module, item):
    fields = CONFIG["schemas"][module]
    hint = CONFIG["field_hints"].get(module, "")
    return (
        "You convert a Wikipedia introduction into one JSON record for a technology encyclopedia.\n"
        f"Return ONLY a JSON object with keys: relevant (true if this is about technology, "
        f"engineering, science tools, space, or tech business/people; else false), {', '.join(fields)}.\n"
        "Rules: use only facts in the text. Use null when unknown. Never invent numbers, dates, "
        "names or financial figures. Keep each value under 40 words, plain English.\n"
        f"{hint}\n\nTITLE: {item['title']}\nTEXT: {item['extract']}"
    )


def key_of(module, e):
    return (e.get("term") if module == "glossary" else e.get("name")) or e.get("title")


def enrich_module(module, budget, dry):
    raw = load_json(RAW_DIR / f"{module}.json", [])
    data_path = DATA_DIR / f"{module}.json"
    rej_path = DATA_DIR / f"{module}.rejected.json"
    data = load_json(data_path, [])
    rejected = set(load_json(rej_path, []))
    done = {key_of(module, e) for e in data} | rejected
    todo = [r for r in raw if r["title"] not in done]
    print(f"[{module}] raw {len(raw)}, done {len(done)}, to do {len(todo)}, budget {budget}")
    used = 0
    for item in todo:
        if used >= budget:
            break
        if dry:
            print("  dry-run:", item["title"])
            used += 1
            continue
        try:
            rec = call_gemini(entry_prompt(module, item))
        except QuotaStop as e:
            print(" ", e)
            break
        except Exception as e:
            print(f"  ! {item['title']}: {e}")
            polite_sleep()
            used += 1
            continue
        used += 1
        if not isinstance(rec, dict) or rec.get("relevant") is False:
            rejected.add(item["title"])
            save_json(rej_path, sorted(rejected))
        else:
            rec.pop("relevant", None)
            if module == "glossary":
                rec.setdefault("term", item["title"])
            else:
                rec.setdefault("name", item["title"])
            rec.update({"source_url": item["url"], "wikidata": item.get("wikidata"),
                        "status": "ai-draft", "updated": TODAY})
            data.append(rec)
            save_json(data_path, data)
        polite_sleep()
    return used


def load_tree_objects():
    seed = load_json(DATA_DIR / "tree.json", {"cols": [], "rows": []})
    cols = seed["cols"]
    objs = [dict(zip(cols, r)) for r in seed["rows"]]
    objs += load_json(DATA_DIR / "tree_extra.json", [])
    return objs


def expand_tree(parent_id, dry):
    objs = load_tree_objects()
    by_id = {o["id"]: o for o in objs}
    if parent_id not in by_id:
        raise SystemExit(f"Unknown tree node '{parent_id}'. Ids are in data/tree.json.")
    parent = by_id[parent_id]
    kids = [o["name"] for o in objs if o["parent"] == parent_id]
    prompt = (
        "You extend a technology tree. Return ONLY a JSON array of up to 8 objects with keys: "
        "id, name, when, what, hardware, software, example.\n"
        "Rules: only real, well documented technologies, inventions or milestones that belong "
        f"under the parent. Do not repeat these existing children: {kids}. "
        f"Each id must start with '{parent_id}-' and be a short lowercase slug. Use null for unknown values. "
        "Never invent dates or facts; if unsure, skip the item. Keep values under 35 words.\n\n"
        f"PARENT: {parent['name']} ({parent['when']}): {parent['what']}"
    )
    if dry:
        print("dry-run prompt:\n", prompt)
        return
    items = call_gemini(prompt)
    extra = load_json(DATA_DIR / "tree_extra.json", [])
    have = set(by_id)
    added = 0
    for it in items if isinstance(items, list) else []:
        if not it.get("id") or it["id"] in have or not it["id"].startswith(parent_id + "-"):
            continue
        it.update({"parent": parent_id, "status": "ai-draft", "updated": TODAY})
        extra.append(it)
        have.add(it["id"])
        added += 1
    save_json(DATA_DIR / "tree_extra.json", extra)
    print(f"added {added} nodes under {parent_id}")


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    dry = "--dry-run" in sys.argv
    if not dry and not KEY:
        raise SystemExit("Set GEMINI_API_KEY first (see BUILD_GUIDE.md step 3).")
    if "--expand-tree" in sys.argv:
        expand_tree(sys.argv[sys.argv.index("--expand-tree") + 1], dry)
    else:
        target = args[0] if args else "all"
        budget = CONFIG["MAX_CALLS_PER_RUN"]
        for m in (MODULES if target == "all" else [target]):
            if budget <= 0:
                break
            budget -= enrich_module(m, budget, dry)
