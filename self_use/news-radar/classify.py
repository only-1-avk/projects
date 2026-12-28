"""Two small helpers used in the manual classification workflow:

1. `python classify.py export`  -> prints unclassified articles as JSON
   (Claude reads this, decides category/subcategory/urgency/impact/country/
   opportunity_note for each one - see taxonomy.py for the fixed category and
   subcategory vocabulary - and writes the results to classified.json)

2. `python classify.py apply`   -> reads classified.json and writes the tags
   back into news.db
"""
import json
import sys
from pathlib import Path

from db import get_conn

HERE = Path(__file__).parent
OUT_FILE = HERE / "to_classify.json"
IN_FILE = HERE / "classified.json"


def export_unclassified(limit=200):
    conn = get_conn()
    rows = conn.execute(
        """SELECT id, source, title, summary FROM articles
           WHERE classified_at IS NULL
           ORDER BY id DESC LIMIT ?""",
        (limit,),
    ).fetchall()
    conn.close()
    data = [
        {"id": r[0], "source": r[1], "title": r[2], "summary": (r[3] or "")[:500]}
        for r in rows
    ]
    OUT_FILE.write_text(json.dumps(data, indent=2), encoding="utf-8")
    print(f"Wrote {len(data)} unclassified articles to {OUT_FILE}")


def apply_classifications():
    if not IN_FILE.exists():
        print(f"{IN_FILE} not found. Create it first (Claude writes this file).")
        return
    data = json.loads(IN_FILE.read_text(encoding="utf-8"))
    conn = get_conn()
    n = 0
    for item in data:
        conn.execute(
            """UPDATE articles SET
                 category=?, subcategory=?, urgency=?, impact=?, country=?,
                 opportunity_note=?, classified_at=datetime('now')
               WHERE id=?""",
            (
                item.get("category"),
                item.get("subcategory"),
                item.get("urgency"),
                item.get("impact"),
                item.get("country"),
                item.get("opportunity_note"),
                item["id"],
            ),
        )
        n += 1
    conn.commit()
    conn.close()
    print(f"Applied classification to {n} articles.")


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else ""
    if cmd == "export":
        export_unclassified()
    elif cmd == "apply":
        apply_classifications()
    else:
        print("Usage: python classify.py [export|apply]")
