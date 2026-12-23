# FitFlow server (FastAPI + MySQL)

Handles accounts (sign up, sign in, delete account) and the cloud backup of
each person's FitFlow data. Passwords are stored as Argon2 hashes, logins use
signed tokens, and the AI key is never stored on the server.

## First-time setup (once)

Open a terminal in this `backend` folder and run:

```
.venv\Scripts\python setup_database.py
```

It asks for your MySQL root password (hidden while typing), creates the
`fitflow` database and a limited `fitflow_app` user, and writes `.env`.
Never share or commit `.env`.

If `.venv` is missing (e.g. on a new computer):

```
C:\Users\shrut\AppData\Local\Programs\Python\Python313\python.exe -m venv .venv
.venv\Scripts\python -m pip install -r requirements-dev.txt
```

## Start the server

```
.venv\Scripts\python -m uvicorn app.main:app --reload --port 8000
```

Then start the app as usual (`npm run dev` in `frontend`). The app sends
`/api/...` requests to this server. Interactive API docs: http://127.0.0.1:8000/docs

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
