"""The fixed category/subcategory vocabulary for this project.
Keep this the single source of truth - classify.py and generate_dashboard.py
both import it, so the dashboard's category browser always matches what's
actually used when tagging articles.
"""

CATEGORIES = {
    "ai-model-release": ["frontier-llm", "open-source-model", "specialized-model"],
    "research": ["ai-safety", "nlp-llm", "robotics", "vision-multimodal",
                 "theory", "infra-serving", "other-science"],
    "funding": ["seed-early", "growth-late", "ipo", "acquisition", "vc-trends"],
    "product-launch": ["dev-tool", "consumer-app", "enterprise-tool", "hardware"],
    "open-source": ["library", "model", "platform"],
    "security": ["vulnerability", "breach-incident", "policy", "tooling", "privacy"],
    "policy": ["regulation", "antitrust", "export-control", "government-deal", "education"],
    "legal": ["lawsuit", "settlement"],
    "business": ["strategy", "market-shift", "outage", "pr-controversy"],
    "space": ["launch", "mission", "policy"],
    "auto-hardware": ["ev", "consumer-hardware", "motorsport"],
    "general": ["history", "culture-entertainment", "commentary", "science-other"],
}

# Old free-form category values (from before this taxonomy existed) mapped
# onto the fixed list above, used only by normalize_categories.py.
CATEGORY_ALIASES = {
    "ai-safety": "research",
    "hardware": "auto-hardware",
    "auto": "auto-hardware",
    "privacy": "security",
    "science": "general",
    "history": "general",
    "culture": "general",
    "commentary": "general",
    "research-integrity": "business",
    "software-engineering": "product-launch",
    "infra": "business",
    "robotics": "research",
}


def all_categories():
    return list(CATEGORIES.keys())


def subcategories_for(category):
    return CATEGORIES.get(category, [])
