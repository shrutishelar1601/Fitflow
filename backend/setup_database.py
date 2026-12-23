"""One-time MySQL setup for FitFlow. Run it yourself:

    .venv\\Scripts\\python setup_database.py

It asks for your MySQL root password (typing stays hidden), then:
  1. creates a database called `fitflow`
  2. creates a MySQL user `fitflow_app` that can ONLY use that database,
     with a long random password
  3. writes those details into backend/.env (which Git never uploads)

Your root password is used once and is not saved anywhere.
"""

import getpass
import secrets
import sys
from pathlib import Path

import pymysql

ENV = Path(__file__).resolve().parent / ".env"
DB_NAME = "fitflow"
APP_USER = "fitflow_app"


def read_env() -> dict:
    if not ENV.exists():
        return {}
    pairs = (line.split("=", 1) for line in ENV.read_text(encoding="utf-8").splitlines() if "=" in line and not line.startswith("#"))
    return {k.strip(): v.strip() for k, v in pairs}


def main() -> int:
    print("FitFlow database setup")
    host = input("MySQL host [127.0.0.1]: ").strip() or "127.0.0.1"
    port = int(input("MySQL port [3306]: ").strip() or "3306")
    admin = input("MySQL admin user [root]: ").strip() or "root"
    password = getpass.getpass(f"Password for {admin} (hidden as you type): ")

    try:
        conn = pymysql.connect(host=host, port=port, user=admin, password=password, autocommit=True)
    except pymysql.err.OperationalError as e:
        print(f"\nCould not connect: {e.args[-1]}\nCheck the password (it's the one you chose when installing MySQL).")
        return 1

    app_password = secrets.token_urlsafe(24)
    with conn.cursor() as cur:
        cur.execute(f"CREATE DATABASE IF NOT EXISTS `{DB_NAME}` CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci")
        cur.execute("CREATE USER IF NOT EXISTS %s@'localhost' IDENTIFIED BY %s", (APP_USER, app_password))
        cur.execute("ALTER USER %s@'localhost' IDENTIFIED BY %s", (APP_USER, app_password))
        cur.execute(f"GRANT ALL PRIVILEGES ON `{DB_NAME}`.* TO %s@'localhost'", (APP_USER,))
    conn.close()

    env = read_env()
    env["DATABASE_URL"] = f"mysql+pymysql://{APP_USER}:{app_password}@{host}:{port}/{DB_NAME}?charset=utf8mb4"
    env.setdefault("SECRET_KEY", secrets.token_urlsafe(48))
    env.setdefault("CORS_ORIGINS", "http://localhost:5173")
    ENV.write_text("".join(f"{k}={v}\n" for k, v in env.items()), encoding="utf-8")

    print(f"\nDone. Database `{DB_NAME}` and user `{APP_USER}` are ready, and settings were saved to {ENV.name}.")
    print("You can close this window.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
