"""Fetch fresh news and rebuild the dashboard in one go.
Used by the scheduled task - run through run_locked.py so news.db
is decrypted once, used, then re-encrypted.

    python run_locked.py refresh_all.py
"""
import fetch_news
import generate_dashboard

if __name__ == "__main__":
    fetch_news.main()
    generate_dashboard.main()
