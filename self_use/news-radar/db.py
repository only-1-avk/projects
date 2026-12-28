import sqlite3
from pathlib import Path

DB_PATH = Path(__file__).parent / "news.db"

SCHEMA = """
CREATE TABLE IF NOT EXISTS articles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    source TEXT NOT NULL,
    source_type TEXT NOT NULL,       -- rss | reddit | arxiv
    title TEXT NOT NULL,
    url TEXT NOT NULL UNIQUE,
    summary TEXT,
    published_at TEXT,
    fetched_at TEXT DEFAULT (datetime('now')),

    -- filled in later by the classification pass (manual, via Claude Code session)
    category TEXT,                   -- fixed vocabulary, see taxonomy.py
    subcategory TEXT,                -- fixed vocabulary, see taxonomy.py
    urgency INTEGER,                 -- 1-5
    impact INTEGER,                  -- 1-5
    country TEXT,                    -- ISO-ish country name for the map
    opportunity_note TEXT,           -- short "why this matters / what you could do" note
    classified_at TEXT
);
"""


def get_conn():
    conn = sqlite3.connect(DB_PATH)
    conn.execute(SCHEMA)
    cols = [r[1] for r in conn.execute("PRAGMA table_info(articles)")]
    if "subcategory" not in cols:
        conn.execute("ALTER TABLE articles ADD COLUMN subcategory TEXT")
    return conn


def insert_article(conn, source, source_type, title, url, summary, published_at):
    try:
        conn.execute(
            """INSERT INTO articles (source, source_type, title, url, summary, published_at)
               VALUES (?, ?, ?, ?, ?, ?)""",
            (source, source_type, title, url, summary, published_at),
        )
        return True
    except sqlite3.IntegrityError:
        return False  # duplicate url, already have it
