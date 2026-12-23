# FitFlow — Your Fitness. Your Rhythm.

FitFlow is a personal fitness and nutrition app that helps you plan, train,
eat and track progress in one place. It is built to be a calm daily
companion: it shows you what's planned, what you actually did, and how
you're trending, without guilt-based messaging.

It works fully offline in the browser. An optional server adds accounts and
cloud backup, so your data can move between devices.

## Features

**Today**
- 24-hour day dial: meals, workout and sleep on one clock face
- Morning check-in (sleep, soreness, energy) that adjusts the day's workout
- Gentle reminders for check-in, water and meals

**Train**
- Workout plans with a live logger: sets, reps, weights and rest timer
- Animated exercise figures and form guides
- Progressive overload: suggests a heavier weight once you hit every rep twice in a row
- Personal records, muscle recovery estimates and a guided mobility player

**Fuel (nutrition)**
- Food log with quick add, search, favourites and "same as yesterday"
- Photo logging: snap a meal and AI estimates the foods and macros (you can edit before saving)
- Barcode scanning using the Open Food Facts database
- Healthy recipe library, a 7-day meal planner and an auto-built grocery list

**Progress and habits**
- Weight trend with a 7-day average, body measurements and private progress photos
- Weekly recap you can download or share as an image
- Habit tracking, sleep and steps
- AI coach chat that answers questions using your own week's data

**Account and data**
- Optional sign-in with automatic cloud backup and conflict handling across devices
- Installable as an app (PWA) and usable offline
- Export or delete all your data at any time

A visual rule runs through the app: **dashed outlines mean planned, solid
fills mean logged.** Every number also shows where it came from (logged,
planned, estimated from a photo, or read from a label).

## Tech stack

| Part | Tools |
|---|---|
| Frontend | React 19, Vite, plain CSS with design tokens, lucide-react icons |
| Backend | Python, FastAPI, SQLAlchemy, SQLite (MySQL supported) |
| Security | Argon2 password hashing, JWT login tokens |
| AI | Claude API via the Anthropic SDK (photo recognition and coach) |
| Offline | localStorage, IndexedDB for photos, a service worker |
| Quality | ESLint for the frontend, pytest for the backend |

## Getting started

You need **Node.js 20+** and, for accounts and backup, **Python 3.11+**.

### 1. Start the app

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. The app works on its own at this point; your
data stays in your browser.

### 2. Start the server (optional, for accounts and cloud backup)

**Windows:** double-click `backend/start-server.cmd`. The first run sets
everything up.

**Mac / Linux:**

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python init_env.py          # creates .env with a random secret key
uvicorn app.main:app --reload --port 8000
```

While developing, the app forwards `/api` requests to the server on port
8000. Interactive API docs are at http://127.0.0.1:8000/docs.

### 3. AI features (optional)

Photo logging and the coach need your own Anthropic API key. Add it in
**Profile → Settings → AI features**. The key is kept only in your browser;
it is never sent to the FitFlow server or included in exports.

## Project structure

```
Fitflow/
├── frontend/              React app
│   ├── public/            icons, app manifest, service worker
│   └── src/
│       ├── pages/         the main screens (Today, Train, Fuel, Progress, Habits, Profile)
│       ├── components/    reusable pieces (dialogs, day dial, planner, coach chat…)
│       ├── lib/           app logic: saving, sync, AI calls, calculations
│       └── data/          built-in workouts, exercises, foods and recipes
├── backend/               FastAPI server
│   ├── app/               settings, database, models, security, API routes
│   └── tests/             automated tests
├── design/                the design direction (offline HTML)
├── backup-original-ui/    the first version of the interface, kept for reference
├── PRD.md                 product requirements
└── PROJECT_ROADMAP.md     roadmap
```

## How data is handled

- Without an account, everything lives in your browser (localStorage, plus
  IndexedDB for photos).
- With an account, the app saves a versioned backup to the server 3 seconds
  after each change. If two devices edit at the same time, the server
  refuses the older one and the app asks which copy to keep, so nothing is
  silently overwritten.
- Passwords are hashed with Argon2 and are never stored as typed.
- Secrets live in `backend/.env`, which Git ignores. The database file is
  ignored too.

## Running checks

```bash
# frontend
cd frontend
npm run lint
npm run build

# backend (Windows path shown; use .venv/bin/python on Mac/Linux)
cd backend
.venv\Scripts\python -m pip install -r requirements-dev.txt
.venv\Scripts\python -m pytest
```

## API

| Method | Path | Purpose |
|---|---|---|
| POST | `/api/register` | Create an account and get a token |
| POST | `/api/login` | Sign in and get a token |
| GET | `/api/me` | Current user |
| DELETE | `/api/me` | Delete the account and its backup |
| GET | `/api/data` | Download the backup and its version |
| PUT | `/api/data` | Save the backup (`base_version` must match, otherwise 409) |
| GET | `/api/health` | Server health check |

## Roadmap

- Move AI calls to the server so users don't need their own key
- Database migrations with Alembic
- Hosting the app and server online
- Wearable and health-app integrations

See [PROJECT_ROADMAP.md](PROJECT_ROADMAP.md) for more.

## Disclaimer

FitFlow gives general fitness and nutrition information. It is not medical
advice. Talk to a professional before starting a new training or diet plan.
