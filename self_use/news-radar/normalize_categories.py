"""One-time migration: remap old free-form category values onto the fixed
taxonomy in taxonomy.py, and assign a subcategory to every already-classified
article using keyword heuristics. New articles get category/subcategory
assigned directly by Claude during classify.py going forward - this script
only backfills what existed before taxonomy.py did.

    python run_locked.py normalize_categories.py
"""
from db import get_conn
from taxonomy import CATEGORIES, CATEGORY_ALIASES

# (new_category -> [(subcategory, [keywords]), ...]); first match wins,
# last entry in each list is the fallback (empty keyword list).
SUBCATEGORY_RULES = {
    "ai-model-release": [
        ("open-source-model", ["open-weight", "open source", "open-source"]),
        ("specialized-model", ["on-device", "flash", "lfm", "cybersecurity model"]),
        ("frontier-llm", []),
    ],
    "research": [
        ("ai-safety", ["safety", "alignment", "jailbreak", "weight-space", "rsi",
                       "self-improvement", "recursive"]),
        ("robotics", ["robot", "manipulation", "dexterous", "embodied"]),
        ("vision-multimodal", ["image", "video", "vlm", "visual", "vision"]),
        ("infra-serving", ["kv cache", "scheduling", "decoding", "inference",
                           "latency", "pruning", "quantiz"]),
        ("nlp-llm", ["llm", "language model", "transformer", "reasoning",
                     "token", "prompt", "fine-tun"]),
        ("other-science", ["physics", "chemistry", "biology", "medical", "eeg",
                           "atomistic", "quantum", "imaging"]),
        ("theory", []),
    ],
    "funding": [
        ("ipo", ["ipo"]),
        ("acquisition", ["acqui", "acquisition", "acquire"]),
        ("vc-trends", ["vc ", "venture capital", "diligence"]),
        ("seed-early", ["seed", "pre-seed", "series a"]),
        ("growth-late", []),
    ],
    "product-launch": [
        ("dev-tool", ["coding agent", "ide", "cli", "sdk", "api", "mcp",
                      "developer", "devin", "raycast"]),
        ("hardware", ["device", "mouse", "speaker", "phone", "laptop", "chip"]),
        ("enterprise-tool", ["enterprise", "b2b"]),
        ("consumer-app", []),
    ],
    "open-source": [
        ("model", ["model", "weight"]),
        ("library", ["library", "scikit", "package"]),
        ("platform", []),
    ],
    "security": [
        ("privacy", ["privacy", "surveillance", "leak", "metadata", "glasses"]),
        ("breach-incident", ["breach", "hack", "hacked", "compromise", "indictment", "hunters"]),
        ("policy", ["restrict", "cryptanalysis", "crypto war", "export"]),
        ("tooling", ["firewall", "secure", "protect"]),
        ("vulnerability", []),
    ],
    "policy": [
        ("antitrust", ["antitrust", "competition regulator", "ftc", "monopoly"]),
        ("export-control", ["export control", "trade", "tariff", "sanction"]),
        ("government-deal", ["stake", "government", "white house"]),
        ("education", ["curriculum", "school", "education"]),
        ("regulation", []),
    ],
    "legal": [
        ("settlement", ["settle", "settlement"]),
        ("lawsuit", []),
    ],
    "business": [
        ("outage", ["outage", "down", "offline"]),
        ("pr-controversy", ["blame", "backlash", "controvers", "receipts", "credibility", "deleted"]),
        ("market-shift", ["traffic", "decline", "shift", "disrupt"]),
        ("strategy", []),
    ],
    "space": [
        ("mission", ["mission", "spacewalk", "station", "moon", "nasa"]),
        ("launch", []),
    ],
    "auto-hardware": [
        ("ev", ["ev", "electric", "battery"]),
        ("motorsport", ["race", "f1", "rally", "motorsport"]),
        ("consumer-hardware", []),
    ],
    "general": [
        ("culture-entertainment", ["movie", "trailer", "film", "game", "anime"]),
        ("science-other", ["universe", "star", "astronomy"]),
        ("history", ["(2016)", "(2012)", "1970s", "history"]),
        ("commentary", []),
    ],
}


def pick_subcategory(new_category, text):
    rules = SUBCATEGORY_RULES.get(new_category)
    if not rules:
        return None
    for subcat, keywords in rules:
        if not keywords:
            return subcat  # fallback entry
        if any(kw in text for kw in keywords):
            return subcat
    return rules[-1][0]


def main():
    conn = get_conn()
    rows = conn.execute(
        "SELECT id, category, title, summary FROM articles WHERE category IS NOT NULL"
    ).fetchall()

    updated = 0
    for article_id, old_category, title, summary in rows:
        new_category = old_category if old_category in CATEGORIES else \
            CATEGORY_ALIASES.get(old_category, "general")
        text = f"{title or ''} {summary or ''}".lower()
        subcategory = pick_subcategory(new_category, text)
        conn.execute(
            "UPDATE articles SET category=?, subcategory=? WHERE id=?",
            (new_category, subcategory, article_id),
        )
        updated += 1

    conn.commit()
    conn.close()
    print(f"Normalized category/subcategory for {updated} articles.")


if __name__ == "__main__":
    main()
