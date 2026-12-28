"""Pull fresh articles from RSS, arXiv and Reddit into news.db.

Run manually, or schedule with Windows Task Scheduler:
    python fetch_news.py
"""
import os
import sys
import yaml
import feedparser
import requests
import xml.etree.ElementTree as ET
from dotenv import load_dotenv

from db import get_conn, insert_article

load_dotenv()

HERE = os.path.dirname(os.path.abspath(__file__))
ARXIV_NS = {"a": "http://www.w3.org/2005/Atom"}
BROWSER_HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 "
                  "(KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
}


def fetch_rss(conn, sources):
    added = 0
    for src in sources:
        try:
            resp = requests.get(src["url"], headers=BROWSER_HEADERS, timeout=20)
            resp.raise_for_status()
            feed = feedparser.parse(resp.content)
        except Exception as e:
            print(f"  ! RSS fetch failed for {src['name']}: {e}")
            continue
        for entry in feed.entries:
            ok = insert_article(
                conn,
                source=src["name"],
                source_type="rss",
                title=entry.get("title", "").strip(),
                url=entry.get("link", "").strip(),
                summary=entry.get("summary", "")[:2000],
                published_at=entry.get("published", entry.get("updated", "")),
            )
            added += ok
        conn.commit()
        print(f"  {src['name']}: {len(feed.entries)} seen")
    return added


def fetch_arxiv(conn, sources, max_results=25):
    added = 0
    for src in sources:
        url = (
            "http://export.arxiv.org/api/query?"
            f"search_query={src['query']}&sortBy=submittedDate&sortOrder=descending"
            f"&max_results={max_results}"
        )
        try:
            resp = requests.get(url, timeout=20)
            resp.raise_for_status()
            root = ET.fromstring(resp.content)
        except Exception as e:
            print(f"  ! arXiv fetch failed for {src['name']}: {e}")
            continue
        entries = root.findall("a:entry", ARXIV_NS)
        for entry in entries:
            title = entry.findtext("a:title", default="", namespaces=ARXIV_NS).strip()
            link = entry.findtext("a:id", default="", namespaces=ARXIV_NS).strip()
            summary = entry.findtext("a:summary", default="", namespaces=ARXIV_NS).strip()[:2000]
            published = entry.findtext("a:published", default="", namespaces=ARXIV_NS)
            ok = insert_article(
                conn,
                source=src["name"],
                source_type="arxiv",
                title=title,
                url=link,
                summary=summary,
                published_at=published,
            )
            added += ok
        conn.commit()
        print(f"  {src['name']}: {len(entries)} seen")
    return added


def fetch_reddit(conn, subreddits):
    client_id = os.getenv("REDDIT_CLIENT_ID")
    client_secret = os.getenv("REDDIT_CLIENT_SECRET")
    user_agent = os.getenv("REDDIT_USER_AGENT", "news-radar/0.1")

    if not client_id or not client_secret:
        print("  ! Skipping Reddit: REDDIT_CLIENT_ID / REDDIT_CLIENT_SECRET not set in .env")
        return 0

    import praw

    reddit = praw.Reddit(
        client_id=client_id,
        client_secret=client_secret,
        user_agent=user_agent,
    )

    added = 0
    for name in subreddits:
        try:
            sub = reddit.subreddit(name)
            posts = list(sub.hot(limit=25))
        except Exception as e:
            print(f"  ! Reddit fetch failed for r/{name}: {e}")
            continue
        for post in posts:
            ok = insert_article(
                conn,
                source=f"r/{name}",
                source_type="reddit",
                title=post.title,
                url=f"https://reddit.com{post.permalink}",
                summary=(post.selftext or "")[:2000],
                published_at=str(post.created_utc),
            )
            added += ok
        conn.commit()
        print(f"  r/{name}: {len(posts)} seen")
    return added


def main():
    with open(os.path.join(HERE, "sources.yaml"), "r", encoding="utf-8") as f:
        sources = yaml.safe_load(f)

    conn = get_conn()

    print("Fetching RSS feeds...")
    n1 = fetch_rss(conn, sources.get("rss", []))

    print("Fetching arXiv...")
    n2 = fetch_arxiv(conn, sources.get("arxiv", []))

    print("Fetching Reddit...")
    n3 = fetch_reddit(conn, sources.get("reddit", []))

    total = n1 + n2 + n3
    print(f"\nDone. {total} new articles added (duplicates skipped).")
    conn.close()


if __name__ == "__main__":
    sys.exit(main())
