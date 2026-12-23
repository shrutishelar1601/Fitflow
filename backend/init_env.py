"""Create backend/.env with a permanent secret key (run once; safe to re-run).

    .venv\\Scripts\\python init_env.py

The secret key signs login tokens. Keeping it in .env (which Git never
uploads) means people stay signed in when the server restarts.
"""

import secrets
from pathlib import Path

ENV = Path(__file__).resolve().parent / ".env"

lines = ENV.read_text(encoding="utf-8").splitlines() if ENV.exists() else []
keys = {line.split("=", 1)[0].strip() for line in lines if "=" in line}
added = []
if "SECRET_KEY" not in keys:
    lines.append(f"SECRET_KEY={secrets.token_urlsafe(48)}")
    added.append("SECRET_KEY")
if "CORS_ORIGINS" not in keys:
    lines.append("CORS_ORIGINS=http://localhost:5173")
    added.append("CORS_ORIGINS")
ENV.write_text("\n".join(lines) + "\n", encoding="utf-8")
print(f"{ENV.name}: " + (f"added {', '.join(added)}" if added else "already set up, nothing changed"))
print("Database: " + next((l.split("=", 1)[1] for l in lines if l.startswith("DATABASE_URL=")), "SQLite file backend/fitflow.db (default)"))
