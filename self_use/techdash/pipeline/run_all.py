"""One command that does everything. Used by UPDATE.bat.

Steps per run (each step is isolated: if one fails, the rest still run):
 1. Collect titles + Wikipedia text for every module (skipped if collected in the last 7 days)
 2. Fill every tab from Wikipedia text (no key needed)
 3. Add Wikidata facts (CEO, owners, ticker, revenue, birth/death years)
 4. Add US revenue from SEC filings
 5. Polish entries with the free Gemini AI (only if API-KEY.txt has a key), within the daily limit
 6. Rebuild the website data and open the site

Options: tools companies ...  (only these modules)   --fresh (re-collect now)   --no-open
"""
import os
import sys
import time
import datetime
from common import CONFIG, RAW_DIR, MODULES, ROOT, env

ARGS = [a for a in sys.argv[1:] if not a.startswith("--")]
FRESH = "--fresh" in sys.argv
NO_OPEN = "--no-open" in sys.argv
TARGETS = [m for m in ARGS if m in MODULES] or MODULES


def step(label, fn):
    print(f"\n=== {label} ===", flush=True)
    try:
        fn()
        return True
    except KeyboardInterrupt:
        raise
    except SystemExit as e:
        print(f"  Stopped: {e}")
    except Exception as e:
        print(f"  Skipped this step ({type(e).__name__}: {str(e)[:160]}). Everything else continues.")
    return False


def main():
    import collect
    import basic_fill
    import wikidata_fill
    import sec_revenue
    import build_js
    import enrich

    started = time.time()
    # 1. collect
    for m in TARGETS:
        f = RAW_DIR / f"{m}.json"
        fresh_enough = f.exists() and (time.time() - f.stat().st_mtime) < 7 * 86400
        if fresh_enough and not FRESH:
            print(f"[{m}] collected recently, skipping (use --fresh to redo)")
            continue
        step(f"Collecting {m} from Wikipedia (takes a few minutes)", lambda m=m: collect.collect(m))
    # 2. basic fill
    step("Filling tabs from Wikipedia text", lambda: [basic_fill.fill(m) for m in TARGETS])
    # 3 + 4. facts
    if "companies" in TARGETS or "people" in TARGETS:
        step("Adding Wikidata facts", lambda: (wikidata_fill.fill_companies(), wikidata_fill.fill_people()))
    if "companies" in TARGETS:
        step("Adding SEC revenue for US-listed companies", sec_revenue.main)
    # 5. AI polish
    if enrich.KEY:
        budget = CONFIG["MAX_CALLS_PER_RUN"]
        print("\n=== AI polish (free Gemini) ===", flush=True)
        try:
            for i, m in enumerate(TARGETS):
                if budget <= 0 or enrich.QUOTA_HIT:
                    break
                share = max(1, budget // (len(TARGETS) - i))
                budget -= enrich.enrich_module(m, share)
        except KeyboardInterrupt:
            raise
        except SystemExit as e:
            print(f"  Stopped: {e}")
        except Exception as e:
            print(f"  AI step stopped ({type(e).__name__}: {str(e)[:160]}). Your data is saved.")
    else:
        print("\nNo API key yet, so entries stay as plain Wikipedia text. Run SETUP.bat to add your free key.")
    # 6. build
    step("Rebuilding website data", build_js.main)
    mins = (time.time() - started) / 60
    msg = f"Finished {datetime.datetime.now():%Y-%m-%d %H:%M} in {mins:.1f} min."
    print("\n" + msg)
    (ROOT / "last_run.txt").write_text(msg + "\n", encoding="utf-8")
    if not NO_OPEN:
        try:
            os.startfile(str(ROOT / "docs" / "index.html"))  # Windows only
        except Exception:
            print("Open docs/index.html in your browser to see the result.")


if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\nStopped by you. Everything collected so far is saved. Run UPDATE.bat again to continue.")
