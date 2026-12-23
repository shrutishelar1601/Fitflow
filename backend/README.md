# FitFlow server (FastAPI + SQLite, MySQL optional)

Handles accounts (sign up, sign in, delete account) and the cloud backup of
each person's FitFlow data. Passwords are stored as Argon2 hashes, logins use
signed tokens, and the AI key is never stored on the server.

## Start the server

Double-click **start-server.cmd** in this folder (or run it from a terminal).
The first time, it sets up Python's add-ons and creates `.env` with a
secret key. Leave the window open while you use the app; close it to stop.

Then start the app as usual (`npm run dev` in `frontend`). The app sends
`/api/...` requests to this server. Interactive API docs: http://127.0.0.1:8000/docs

## Where the data lives

- **Now:** a single SQLite file, `backend/fitflow.db`. Back it up by copying
  the file. Git ignores it on purpose (it holds people's personal data).
- **Later (MySQL):** run `.venv\Scripts\python setup_database.py`. It asks for
  your MySQL root password (hidden), creates the `fitflow` database and a
  limited `fitflow_app` user, and adds the address to `.env`. The code
  works with both, so nothing else changes. Existing SQLite accounts are not
  copied across automatically.

Never share or commit `.env`: it holds the secret key (and the MySQL password, if used).

## Run the tests

```
.venv\Scripts\python -m pytest
```

Tests use a throwaway SQLite file, never your real database.

## API

| Method | Path | What it does |
|---|---|---|
| POST | /api/register | Create an account → token |
| POST | /api/login | Sign in → token |
| GET | /api/me | Who am I |
| DELETE | /api/me | Delete account and backup |
| GET | /api/data | Download the backup (with its version) |
| PUT | /api/data | Save the backup; `base_version` must match or you get 409 |
