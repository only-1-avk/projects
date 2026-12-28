"""Search your entire news history (everything ever fetched, never deleted).

    python run_locked.py search.py "openai"
    python run_locked.py search.py "funding" --since 2026-12-01
    python run_locked.py search.py --country India
    python run_locked.py search.py --category security --min-impact 3
"""
import argparse

from db import get_conn


def main():
    p = argparse.ArgumentParser()
    p.add_argument("keyword", nargs="?", default=None, help="text to search in title/summary")
    p.add_argument("--since", default=None, help="only articles fetched on/after this date, e.g. 2026-12-01")
    p.add_argument("--country", default=None)
    p.add_argument("--category", default=None)
    p.add_argument("--min-impact", type=int, default=None)
    p.add_argument("--min-urgency", type=int, default=None)
    p.add_argument("--limit", type=int, default=50)
    args = p.parse_args()

    where = []
    params = []
    if args.keyword:
        where.append("(title LIKE ? OR summary LIKE ?)")
        params += [f"%{args.keyword}%", f"%{args.keyword}%"]
    if args.since:
        where.append("fetched_at >= ?")
        params.append(args.since)
    if args.country:
        where.append("country = ?")
        params.append(args.country)
    if args.category:
        where.append("category = ?")
        params.append(args.category)
    if args.min_impact:
        where.append("impact >= ?")
        params.append(args.min_impact)
    if args.min_urgency:
        where.append("urgency >= ?")
        params.append(args.min_urgency)

    sql = "SELECT fetched_at, source, title, url, category, urgency, impact, country, opportunity_note FROM articles"
    if where:
        sql += " WHERE " + " AND ".join(where)
    sql += " ORDER BY fetched_at DESC LIMIT ?"
    params.append(args.limit)

    conn = get_conn()
    rows = conn.execute(sql, params).fetchall()
    conn.close()

    print(f"{len(rows)} result(s):\n")
    for r in rows:
        fetched_at, source, title, url, category, urgency, impact, country, note = r
        tags = " ".join(filter(None, [category, country,
                                       f"U{urgency}" if urgency else None,
                                       f"I{impact}" if impact else None]))
        print(f"[{fetched_at}] {source} - {title}")
        if tags:
            print(f"    {tags}")
        if note:
            print(f"    -> {note}")
        print(f"    {url}\n")


if __name__ == "__main__":
    main()
