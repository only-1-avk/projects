"""Convert data/*.json into docs/data/*.js so the website works offline (double-click).

Usage: python pipeline/build_js.py
"""
import datetime
import json
from common import DATA_DIR, DOCS_DATA_DIR, MODULES, load_json


def write_js(name, obj):
    text = "window.TD = window.TD || {};\nTD." + name + " = " + json.dumps(obj, ensure_ascii=False) + ";\n"
    (DOCS_DATA_DIR / f"{name}.js").write_text(text, encoding="utf-8")


def build_tree():
    seed = load_json(DATA_DIR / "tree.json", {"cols": [], "rows": []})
    objs = [dict(zip(seed["cols"], r)) for r in seed["rows"]]
    for o in objs:
        o["status"] = seed.get("status", "seed-needs-review")
    ids = {o["id"] for o in objs}
    for o in load_json(DATA_DIR / "tree_extra.json", []):
        if o.get("parent") in ids and o.get("id") not in ids:
            objs.append(o)
            ids.add(o["id"])
    write_js("tree", objs)
    return len(objs)


def build_chains():
    d = load_json(DATA_DIR / "chains.json", {"chains": []})
    for c in d.get("chains", []):
        c["status"] = d.get("status", "seed-needs-review")
    write_js("chains", d.get("chains", []))
    return len(d.get("chains", []))


def main():
    counts = {"tree": build_tree(), "chains": build_chains()}
    for m in MODULES:
        items = load_json(DATA_DIR / f"{m}.json", [])
        write_js(m, items)
        counts[m] = len(items)
    write_js("meta", {"counts": counts, "built": datetime.date.today().isoformat()})
    print("built:", counts)


if __name__ == "__main__":
    main()
