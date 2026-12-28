"""Run another script with news.db decrypted, then re-encrypt it afterward
(even if the script fails). This is how every other script in this project
should be invoked, so the database is never left sitting on disk in plaintext.

    python run_locked.py fetch_news.py
    python run_locked.py generate_dashboard.py
    python run_locked.py classify.py export
    python run_locked.py refresh_all.py
"""
import subprocess
import sys

import crypto_store


def main():
    if len(sys.argv) < 2:
        print("Usage: python run_locked.py <script.py> [args...]")
        return 1
    crypto_store.unlock()
    try:
        result = subprocess.run([sys.executable] + sys.argv[1:])
        return result.returncode
    finally:
        crypto_store.lock()


if __name__ == "__main__":
    sys.exit(main())
