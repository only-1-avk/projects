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
