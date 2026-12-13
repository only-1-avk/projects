"""Add real revenue numbers to companies using free SEC EDGAR data (US-listed companies).

Needs a `ticker` on each entry in data/companies.json (the AI fills it only when the
Wikipedia text states it; you can also add tickers by hand).
Usage: python pipeline/sec_revenue.py
SEC asks for a User-Agent with contact details: set it in pipeline/config.json.
"""
import datetime
import time
import requests
from common import DATA_DIR, headers, load_json, save_json

CONCEPTS = ["RevenueFromContractWithCustomerExcludingAssessedTax", "Revenues", "SalesRevenueNet"]


def bucket(v):
    if v >= 100e9:
        return "5. Over $100B"
    if v >= 10e9:
        return "4. $10B to $100B"
    if v >= 1e9:
        return "3. $1B to $10B"
    if v >= 100e6:
        return "2. $100M to $1B"
    return "1. Under $100M"


def annual_revenue(facts):
    best = None
    gaap = facts.get("facts", {}).get("us-gaap", {})
    for concept in CONCEPTS:
        for e in gaap.get(concept, {}).get("units", {}).get("USD", []):
            if e.get("form") != "10-K" or e.get("fp") != "FY" or "start" not in e:
                continue
            days = (datetime.date.fromisoformat(e["end"]) - datetime.date.fromisoformat(e["start"])).days
            if 350 <= days <= 380 and (best is None or e["end"] > best["end"]):
                best = e
        if best:
            break
    return best


def main():
    path = DATA_DIR / "companies.json"
    companies = load_json(path, [])
    todo = [c for c in companies if c.get("ticker")]
    if not todo:
        print("No companies with a ticker yet.")
        return
    tickers = requests.get("https://www.sec.gov/files/company_tickers.json", headers=headers(), timeout=30).json()
    cik_by_ticker = {v["ticker"].upper(): str(v["cik_str"]).zfill(10) for v in tickers.values()}
    for c in todo:
        cik = cik_by_ticker.get(str(c["ticker"]).upper())
        if not cik:
            continue
        try:
            r = requests.get(f"https://data.sec.gov/api/xbrl/companyfacts/CIK{cik}.json", headers=headers(), timeout=30)
            r.raise_for_status()
            e = annual_revenue(r.json())
        except Exception as ex:
            print("  !", c.get("name"), ex)
            continue
        if e:
            c["revenue_usd"] = e["val"]
            c["revenue_fy_end"] = e["end"]
            c["revenue_bucket"] = bucket(e["val"])
            c["revenue_source"] = f"https://data.sec.gov/api/xbrl/companyfacts/CIK{cik}.json"
            print("  ok", c["name"], e["val"])
        time.sleep(0.2)  # stay far below SEC's 10 requests per second
    save_json(path, companies)


if __name__ == "__main__":
    main()
