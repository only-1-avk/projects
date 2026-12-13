"""Polish entries with the free Gemini API (10 items per call).

Normally you do not run this directly: UPDATE.bat runs everything via run_all.py.
Manual use:  python pipeline/enrich.py tools | all | --expand-tree f-stone   (add --dry-run to test)
Entries first created from plain Wikipedia text (status wikipedia-extract) are upgraded to ai-draft,
and entries the AI says are off-topic are removed.
"""
import json
import re
import sys
import time
import datetime
import requests
from common import (CONFIG, RAW_DIR, DATA_DIR, MODULES, load_json, save_json,
                    polite_sleep, env)

KEY = env("GEMINI_API_KEY")
MODEL = env("GEMINI_MODEL") or CONFIG["gemini_model_default"]
BASE = "https://generativelanguage.googleapis.com/v1beta"
TODAY = datetime.date.today().isoformat()
QUOTA_HIT = False
FACT_KEYS = {"founded", "hq", "sector", "ceo", "owners", "ticker", "revenue_usd", "revenue_bucket",
             "revenue_fy_end", "revenue_source", "years", "field"}
_picked = False


class QuotaStop(Exception):
    pass


def autopick_model():
    """If the configured model does not exist, choose the newest non-preview Flash model that your key can use."""
    r = requests.get(f"{BASE}/models", params={"key": KEY, "pageSize": 200}, timeout=30)
    r.raise_for_status()
    names = []
    for m in r.json().get("models", []):
        n = m["name"].replace("models/", "")
        if "generateContent" not in m.get("supportedGenerationMethods", []):
            continue
        if "flash" not in n or any(x in n for x in ("lite", "image", "tts", "live", "audio", "thinking", "exp", "preview", "vision")):
            continue
        ver = re.search(r"(\d+(?:\.\d+)?)", n)
        names.append((float(ver.group(1)) if ver else 0, n))
    if not names:
        raise SystemExit("No usable Gemini model found for your key. Check the key in API-KEY.txt.")
    names.sort(reverse=True)
    return names[0][1]


def call_gemini(prompt):
    global MODEL, QUOTA_HIT, _picked
    body = {"contents": [{"parts": [{"text": prompt}]}],
            "generationConfig": {"temperature": 0.2, "responseMimeType": "application/json"}}
    for attempt in range(4):
        r = requests.post(f"{BASE}/models/{MODEL}:generateContent", params={"key": KEY}, json=body, timeout=120)
        if r.status_code == 404 and not _picked:
            _picked = True
            MODEL = autopick_model()
            print(f"  (using Gemini model: {MODEL})", flush=True)
            continue
        if r.status_code in (400, 401, 403):
            raise SystemExit("Gemini did not accept the API key. Open API-KEY.txt and paste a fresh key from "
                             "aistudio.google.com/apikey (one line, nothing else).")
        if r.status_code == 429:
            if "PerDay" in r.text or "per day" in r.text.lower() or attempt >= 2:
                QUOTA_HIT = True
                raise QuotaStop("Gemini free daily limit reached. Run UPDATE.bat again tomorrow.")
            print("  (rate limit, waiting 65 seconds...)", flush=True)
            time.sleep(65)
            continue
        if r.status_code in (500, 503):
            time.sleep(20)
            continue
        r.raise_for_status()
        text = r.json()["candidates"][0]["content"]["parts"][0]["text"]
        text = re.sub(r"^```(?:json)?|```$", "", text.strip(), flags=re.M).strip()
        return json.loads(text)
    raise RuntimeError("Gemini is busy, will retry next run")


def batch_prompt(module, items):
    fields = CONFIG["schemas"][module]
    hint = CONFIG["field_hints"].get(module, "")
    body = "\n\n".join(f"### ITEM {i}\nTITLE: {it['title']}\nTEXT: {it['extract'][:900]}" for i, it in enumerate(items))
    return (
        "You convert Wikipedia introductions into JSON records for a technology encyclopedia.\n"
        f"Return ONLY a JSON array with exactly {len(items)} objects, in the same order as the items. "
        f"Each object has keys: index (the ITEM number), relevant (true if the item is about technology, "
        f"engineering, science tools, space, or tech business/people; else false), {', '.join(fields)}.\n"
        "Rules: use only facts in that item's text. Use null when unknown. Never invent numbers, dates, "
        "names or financial figures. Keep each value under 40 words, plain English.\n"
        f"{hint}\n\n{body}"
    )


def key_of(module, e):
    return (e.get("term") if module == "glossary" else e.get("name")) or e.get("title")


def enrich_module(module, budget, dry=False):
    raw = load_json(RAW_DIR / f"{module}.json", [])
    data_path = DATA_DIR / f"{module}.json"
    rej_path = DATA_DIR / f"{module}.rejected.json"
    data = load_json(data_path, [])
    rejected = set(load_json(rej_path, []))
    finished_urls = {e.get("source_url") for e in data if e.get("status") != "wikipedia-extract"}
    todo = [r for r in raw if r["title"] not in rejected and r["url"] not in finished_urls]
    size = CONFIG.get("BATCH_SIZE", 10)
    print(f"[{module}] AI polish: {len(todo)} entries waiting, {size} per call, up to {budget} calls", flush=True)
    used = 0
    for start in range(0, len(todo), size):
        if used >= budget:
            break
        items = todo[start:start + size]
        if dry:
            print("  dry-run batch:", [i["title"] for i in items])
            used += 1
            continue
        try:
            recs = call_gemini(batch_prompt(module, items))
        except QuotaStop as e:
            print(" ", e)
            break
        except SystemExit:
            raise
        except Exception as e:
            print(f"  (one batch failed, will retry next run: {str(e)[:120]})")
            used += 1
            polite_sleep()
            continue
        used += 1
        recs = recs if isinstance(recs, list) else []
        by_index = {r.get("index"): r for r in recs if isinstance(r, dict)}
        for i, item in enumerate(items):
            rec = by_index.get(i)
            if rec is None:
                continue  # unanswered: stays in the to-do list
            previous = next((e for e in data if e.get("source_url") == item["url"]), {})
            data = [e for e in data if e.get("source_url") != item["url"]]
            if rec.get("relevant") is False:
                rejected.add(item["title"])
                continue
            rec.pop("relevant", None)
            rec.pop("index", None)
            if module == "glossary":
                rec["term"] = rec.get("term") or item["title"]
            else:
                rec["name"] = rec.get("name") or item["title"]
            # Verified facts (Wikidata/SEC) win over the AI; the AI never blanks a value we already have.
            for k, v in previous.items():
                if v in (None, "", []):
                    continue
                if k in FACT_KEYS or rec.get(k) in (None, ""):
                    rec[k] = v
            rec.update({"source_url": item["url"], "wikidata": item.get("wikidata"),
                        "status": "ai-draft", "updated": TODAY})
            data.append(rec)
        save_json(data_path, data)
        save_json(rej_path, sorted(rejected))
        print(f"  call {used}: {len(data)} entries in {module}", flush=True)
        polite_sleep()
    return used


def load_tree_objects():
    seed = load_json(DATA_DIR / "tree.json", {"cols": [], "rows": []})
    objs = [dict(zip(seed["cols"], r)) for r in seed["rows"]]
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
        return 0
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
    return added


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    dry = "--dry-run" in sys.argv
    if not dry and not KEY:
        raise SystemExit("No API key found. Run SETUP.bat first.")
    if "--expand-tree" in sys.argv:
        expand_tree(sys.argv[sys.argv.index("--expand-tree") + 1], dry)
    else:
        target = args[0] if args else "all"
        budget = CONFIG["MAX_CALLS_PER_RUN"]
        for m in (MODULES if target == "all" else [target]):
            if budget <= 0 or QUOTA_HIT:
                break
            budget -= enrich_module(m, budget, dry)
