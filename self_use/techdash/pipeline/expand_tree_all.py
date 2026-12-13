"""Grow the tech tree with the free Gemini AI. Used by EXPAND-TREE.bat.

Each run asks the AI for new sub-topics under existing nodes (up to 8 per node), working from the
top of the tree downward, up to TREE_CALLS_PER_RUN calls. Nodes already expanded are remembered in
data/tree_expanded.json, so every run continues where the last one stopped. New nodes are labelled
ai-draft. Depth limit: nodes deeper than MAX_DEPTH are not expanded further.
"""
import sys
import time
from common import CONFIG, DATA_DIR, load_json, save_json, polite_sleep, env
import enrich

MAX_DEPTH = CONFIG.get("TREE_MAX_DEPTH", 3)
CALLS = CONFIG.get("TREE_CALLS_PER_RUN", 30)


def depths(objs):
    by = {o["id"]: o for o in objs}
    out = {}
    for o in objs:
        d, cur, seen = 0, o, set()
        while cur.get("parent") and cur["parent"] in by and cur["id"] not in seen:
            seen.add(cur["id"])
            cur = by[cur["parent"]]
            d += 1
        out[o["id"]] = d
    return out


def main():
    if not enrich.KEY:
        raise SystemExit("No API key yet. Run SETUP.bat and paste your free Gemini key, then try again.")
    done_path = DATA_DIR / "tree_expanded.json"
    done = set(load_json(done_path, []))
    used = added_total = 0
    while used < CALLS:
        objs = enrich.load_tree_objects()
        d = depths(objs)
        order = {o["id"]: i for i, o in enumerate(objs)}
        todo = sorted([o for o in objs if o["id"] not in done and 1 <= d[o["id"]] <= MAX_DEPTH],
                      key=lambda o: (d[o["id"]], order[o["id"]]))
        if not todo:
            print("Nothing left to expand within the depth limit. The tree is as big as this setting allows.")
            break
        node = todo[0]
        print(f"[{used + 1}/{CALLS}] expanding: {node['name']}", flush=True)
        try:
            added = enrich.expand_tree(node["id"], False)
        except enrich.QuotaStop as e:
            print(" ", e)
            break
        except SystemExit:
            raise
        except Exception as e:
            print(f"  (failed, will retry next run: {str(e)[:120]})")
            used += 1
            polite_sleep()
            continue
        done.add(node["id"])
        save_json(done_path, sorted(done))
        added_total += added
        used += 1
        polite_sleep()
    import build_js
    build_js.main()
    print(f"\nAdded {added_total} new tree nodes this run. Refresh the website to see them (docs/index.html).")


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\nStopped by you. Progress is saved. Run EXPAND-TREE.bat again to continue.")
