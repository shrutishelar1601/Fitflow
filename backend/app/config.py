"""Settings, read from the private backend/.env file."""

import os
import secrets
import warnings
from pathlib import Path

from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")

# Without a .env file the server falls back to a local SQLite file, which is
# handy for trying things out. The real setup uses MySQL (see setup_database.py).
DATABASE_URL = os.getenv("DATABASE_URL") or f"sqlite:///{BASE_DIR / 'dev.db'}"

SECRET_KEY = os.getenv("SECRET_KEY") or ""
if not SECRET_KEY:
    SECRET_KEY = secrets.token_urlsafe(48)
    warnings.warn("SECRET_KEY is not set: using a temporary one, so everyone is signed out when the server restarts.")

TOKEN_DAYS = int(os.getenv("TOKEN_DAYS", "30"))
CORS_ORIGINS = [o.strip() for o in os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",") if o.strip()]

# Largest backup accepted, in bytes. Photos are never uploaded, so real
# backups are a few hundred KB at most.
MAX_DATA_BYTES = 5 * 1024 * 1024
