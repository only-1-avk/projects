"""Encrypt news.db at rest. The key lives in Windows Credential Manager
(tied to your Windows login), never in a file or in code.

news.db        - plaintext, exists only while a script is actively running
news.db.enc    - encrypted copy, what actually sits on disk at rest

unlock() decrypts news.db.enc -> news.db (if needed).
lock()   encrypts news.db -> news.db.enc and deletes the plaintext copy.
"""
from pathlib import Path

import keyring
from cryptography.fernet import Fernet

SERVICE = "news-radar"
KEY_NAME = "db-encryption-key"
HERE = Path(__file__).parent
DB_PLAIN = HERE / "news.db"
DB_ENC = HERE / "news.db.enc"


def _get_key() -> bytes:
    key = keyring.get_password(SERVICE, KEY_NAME)
    if key is None:
        key = Fernet.generate_key().decode()
        keyring.set_password(SERVICE, KEY_NAME, key)
    return key.encode()


def unlock():
    if DB_PLAIN.exists():
        return
    if not DB_ENC.exists():
        return  # first run ever, nothing to decrypt yet
    f = Fernet(_get_key())
    DB_PLAIN.write_bytes(f.decrypt(DB_ENC.read_bytes()))


def lock():
    if not DB_PLAIN.exists():
        return
    f = Fernet(_get_key())
    DB_ENC.write_bytes(f.encrypt(DB_PLAIN.read_bytes()))
    DB_PLAIN.unlink()
