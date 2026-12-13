"""Add verifiable facts from Wikidata (free, no key): companies and people.

Companies: founded year, headquarters, industry, CEO, owners, stock ticker, revenue (USD).
People: birth/death years and occupation.  Only EMPTY fields are filled, never overwritten.
CFOs are rarely in Wikidata, so that field usually stays empty.
"""
import time
import requests
from common import DATA_DIR, headers, load_json, save_json
from sec_revenue import bucket

API = "https://www.wikidata.org/w/api.php"
USD = "Q4917"
US_EXCHANGES = {"Q13677": "NYSE", "Q82059": "NASDAQ"}


def get(params):
    r = requests.get(API, params=dict(params, format="json"), headers=headers(), timeout=60)
    r.raise_for_status()
    return r.json()


def entities(ids, props):
    out = {}
    ids = list(ids)
    for i in range(0, len(ids), 25):
        d = get({"action": "wbgetentities", "ids": "|".join(ids[i:i + 25]), "props": props, "languages": "en"})
        out.update(d.get("entities", {}))
        time.sleep(0.3)
    return out


def live(claims, pid):
    """Statements for a property that are not deprecated and have no end date (P582)."""
    res = []
    for s in claims.get(pid, []):
        if s.get("rank") == "deprecated":
            continue
        if "P582" in s.get("qualifiers", {}):
            continue
        res.append(s)
    preferred = [s for s in res if s.get("rank") == "preferred"]
    return preferred or res


def qid(s):
    try:
        return s["mainsnak"]["datavalue"]["value"]["id"]
    except (KeyError, TypeError):
        return None


def year_of(s):
    try:
        t = s["mainsnak"]["datavalue"]["value"]["time"]
        y = int(t[1:5])
        return f"{y} BCE" if t[0] == "-" else str(y)
    except (KeyError, TypeError, ValueError):
        return None


def latest_usd_revenue(claims):
    best = None
    for s in claims.get("P2139", []):
        if s.get("rank") == "deprecated":
            continue
        try:
            v = s["mainsnak"]["datavalue"]["value"]
            if not v["unit"].endswith("/" + USD):
                continue
            amount = float(v["amount"])
        except (KeyError, TypeError, ValueError):
            continue
        when = ""
        for q in s.get("qualifiers", {}).get("P585", []):
            try:
                when = q["datavalue"]["value"]["time"]
            except (KeyError, TypeError):
                pass
        if best is None or when > best[1]:
            best = (amount, when)
    return best


def labels(qids):
    qids = sorted({q for q in qids if q})
    ents = entities(qids, "labels") if qids else {}
    return {k: v.get("labels", {}).get("en", {}).get("value") for k, v in ents.items()}


def fill_companies():
    path = DATA_DIR / "companies.json"
    allc = load_json(path, [])
    items = [e for e in allc if e.get("wikidata")]
    if not items:
        return
    ents = entities({e["wikidata"] for e in items}, "claims")
    need = []
    for e in items:
        c = ents.get(e["wikidata"], {}).get("claims", {})
        for pid in ("P159", "P452", "P169", "P127", "P749"):
            need += [qid(s) for s in live(c, pid)[:3]]
    lab = labels(need)
    n = 0
    for e in items:
        c = ents.get(e["wikidata"], {}).get("claims", {})
        if not c:
            continue

        def put(field, value):
            if value and not e.get(field):
                e[field] = value

        put("founded", next((year_of(s) for s in c.get("P571", []) if year_of(s)), None))
        put("hq", ", ".join(filter(None, [lab.get(qid(s)) for s in live(c, "P159")[:1]])))
        put("sector", ", ".join(filter(None, [lab.get(qid(s)) for s in live(c, "P452")[:3]])))
        put("ceo", ", ".join(filter(None, [lab.get(qid(s)) for s in live(c, "P169")[:1]])))
        owners = [lab.get(qid(s)) for s in live(c, "P127")[:3]] or [lab.get(qid(s)) for s in live(c, "P749")[:2]]
        put("owners", ", ".join(filter(None, owners)))
        for s in c.get("P414", []):
            if qid(s) in US_EXCHANGES:
                for q in s.get("qualifiers", {}).get("P249", []):
                    try:
                        put("ticker", q["datavalue"]["value"])
                    except (KeyError, TypeError):
                        pass
        rev = latest_usd_revenue(c)
        if rev and not e.get("revenue_usd"):
            e["revenue_usd"] = rev[0]
            e["revenue_bucket"] = bucket(rev[0])
            e["revenue_fy_end"] = rev[1][1:11] if rev[1] else None
            e["revenue_source"] = "https://www.wikidata.org/wiki/" + e["wikidata"]
        n += 1
    save_json(path, allc)
    print(f"[companies] Wikidata facts checked for {n} entries")


def fill_people():
    path = DATA_DIR / "people.json"
    allp = load_json(path, [])
    items = [e for e in allp if e.get("wikidata")]
    if not items:
        return
    ents = entities({e["wikidata"] for e in items}, "claims")
    need = []
    for e in items:
        c = ents.get(e["wikidata"], {}).get("claims", {})
        need += [qid(s) for s in c.get("P106", [])[:3]]
    lab = labels(need)
    for e in items:
        c = ents.get(e["wikidata"], {}).get("claims", {})
        if not c:
            continue
        b = next((year_of(s) for s in c.get("P569", []) if year_of(s)), None)
        d = next((year_of(s) for s in c.get("P570", []) if year_of(s)), None)
        if not e.get("years") and b:
            e["years"] = f"{b} to {d}" if d else f"born {b}"
        if not e.get("field"):
            f = ", ".join(filter(None, [lab.get(qid(s)) for s in c.get("P106", [])[:3]]))
            if f:
                e["field"] = f
    save_json(path, allp)
    print(f"[people] Wikidata facts checked for {len(items)} entries")


if __name__ == "__main__":
    fill_companies()
    fill_people()
