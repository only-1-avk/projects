"""Shared helpers for the TechDash pipeline."""
import json
import os
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CONFIG = json.loads((ROOT / "pipeline" / "config.json").read_text(encoding="utf-8"))
RAW_DIR = ROOT / "pipeline" / "raw"
DATA_DIR = ROOT / "data"
DOCS_DATA_DIR = ROOT / "docs" / "data"
RAW_DIR.mkdir(parents=True, exist_ok=True)
DATA_DIR.mkdir(parents=True, exist_ok=True)
DOCS_DATA_DIR.mkdir(parents=True, exist_ok=True)

def _load_env():
    """Read KEY=value lines from a .env file in the project root (never commit it)."""
    p = ROOT / ".env"
    if not p.exists():
        return
    for line in p.read_text(encoding="utf-8-sig").splitlines():
        line = line.strip()
        if line and not line.startswith("#") and "=" in line:
            k, v = line.split("=", 1)
            os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))


def _load_key_file():
    """Easiest option for beginners: a plain text file API-KEY.txt containing only the key."""
    p = ROOT / "API-KEY.txt"
    if p.exists():
        key = p.read_text(encoding="utf-8-sig").strip().splitlines()
        key = key[0].strip().strip('"').strip("'") if key else ""
        if key and "PASTE" not in key.upper():
            os.environ.setdefault("GEMINI_API_KEY", key)


_load_env()
_load_key_file()
MODULES = list(CONFIG["schemas"].keys())


def load_json(path, default):
    path = Path(path)
    if path.exists():
        return json.loads(path.read_text(encoding="utf-8"))
    return default


def save_json(path, obj):
    Path(path).write_text(json.dumps(obj, ensure_ascii=False, indent=1), encoding="utf-8")


def headers():
    return {"User-Agent": CONFIG["user_agent"]}


def polite_sleep(seconds=None):
    time.sleep(CONFIG["SECONDS_BETWEEN_CALLS"] if seconds is None else seconds)


def env(name, default=None):
    return os.environ.get(name, default)
