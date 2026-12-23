# FITFLOW — Project Roadmap

**Project:** FITFLOW  
**Tagline:** Your Fitness. Your Rhythm.  
**Purpose:** Practical implementation sequence for the FITFLOW product.

## How to use this roadmap

Work through the phases in order. Each phase should produce something that can be opened, tested, and reviewed before moving on. Do not start by building every feature or integrating AI. First create a reliable, usable core product.

The PRD explains **what** FITFLOW should do. This roadmap explains **in what order** to build it.

## Phase 1 — Project foundation and design system

### Tasks
- Create the FITFLOW project folder and GitHub repository.
- Add the documentation folder.
- Set up the React + Vite frontend.
- Confirm the app runs locally.
- Create the initial folder structure.
- Add global colours, typography, spacing, and reusable design tokens.
- Set up Git and make the first commit.

### Deliverables
- Working Vite + React starter app.
- Project repository.
- Initial design tokens and documentation.

### Done when
- The app starts locally without errors.
- The project is committed to GitHub.
- The selected terracotta design palette is documented and available in the app.

## Phase 2 — Frontend structure and navigation

### Tasks
- Build the main application layout.
- Create the desktop sidebar.
- Create a mobile navigation pattern.
- Add page routes or a simple page-switching structure.
- Build reusable buttons, cards, inputs, badges, and navigation items.
- Add responsive behaviour.

### Deliverables
- Main app shell.
- Sidebar and mobile navigation.
- Reusable UI components.

### Done when
- Users can navigate between placeholder pages.
- Layout works on desktop and mobile.
- Components use consistent design tokens.

## Phase 3 — Authentication and onboarding

### Tasks
- Design sign-up and sign-in screens.
- Build onboarding screens for goals, experience, preferences, and availability.
- Add form validation and clear error messages.
- Connect authentication to the backend when the backend is ready.
- Save and retrieve user profile information.

### Deliverables
- Authentication screens and flows.
- Onboarding flow.
- User profile data structure.

### Done when
- A user can complete onboarding.
- Required fields are validated.
- User preferences can be reviewed and edited.

## Phase 4 — Dashboard

### Tasks
- Create the dashboard layout.
- Add today's workout card.
- Add meal-plan overview.
- Add actual nutrition intake summary.
- Add habit and activity summaries.
- Add progress overview and helpful empty states.
- Use sample data initially, then connect real user data.

### Deliverables
- Responsive FITFLOW dashboard.

### Done when
- Dashboard sections display clearly.
- Planned and completed/logged information are visually distinct.
- Empty and loading states are handled.

## Phase 5 — Workout management

### Tasks
- Create the exercise data structure.
- Build the exercise library.
- Build workout plan and workout detail screens.
- Display sets, reps, rest, and instructions.
- Add workout completion tracking.
- Add workout history.
- Allow users to record performance notes and values.

### Deliverables
- Exercise library.
- Workout plan screens.
- Workout completion and history.

### Done when
- A user can view a workout and mark it complete.
- Completed workouts appear in history.
- Exercise information is easy to understand.

## Phase 6 — Nutrition and meal planning

### Tasks
- Define meal and ingredient data structures.
- Build daily meal-plan screens.
- Show ingredients and serving suggestions.
- Add meal substitutions.
- Add dietary preference handling.
- Build a basic grocery list.

### Deliverables
- Meal-plan interface.
- Substitution flow.
- Grocery list.

### Done when
- A user can view a daily meal plan.
- A user can see meal details and alternatives.
- Planned meals are not automatically treated as eaten.

## Phase 7 — Food logging and nutrition tracking

### Tasks
- Build food search or a starter food catalogue.
- Add manual food entry.
- Add serving-size selection and editing.
- Save actual food diary entries.
- Calculate daily calories and macronutrient totals.
- Add edit and delete actions.
- Clearly label estimates and their serving basis.

### Deliverables
- Food diary.
- Daily nutrition summary.
- Editable food entries.

### Done when
- A user can log food they actually consumed.
- Daily totals update from logged entries.
- Users can correct or remove entries.
- Planned meals remain separate from actual consumption.

## Phase 8 — Progress analytics and habit tracking

### Tasks
- Add weight and optional measurement logging.
- Create progress charts.
- Show workout consistency and history.
- Add habit tracking.
- Add date filters and useful summaries.
- Avoid judgemental or guilt-based feedback.

### Deliverables
- Progress page.
- Habit tracker.
- Basic analytics.

### Done when
- Users can add and review progress records.
- Charts reflect saved records.
- Users can understand trends over time.

## Phase 9 — AI assistant and intelligent recommendations

### Tasks
- Identify the specific tasks where AI adds value.
- Connect an LLM API through the backend; do not expose secret API keys in frontend code.
- Provide only relevant user context to the AI.
- Add suggestions for workout alternatives, meal ideas, and summaries.
- Require user confirmation before AI changes or logs records.
- Add safety boundaries and handling for uncertain information.
- Test inaccurate, unsafe, and edge-case prompts.

### Deliverables
- Initial AI assistant.
- Contextual recommendation features.
- Safety and validation rules.

### Done when
- AI responses use relevant available data.
- AI does not invent logged activity or nutrition values.
- Users remain in control of changes.
- Unsafe or medical requests are handled appropriately.

## Phase 10 — Testing, optimisation, and deployment

### Tasks
- Test key user journeys from onboarding to tracking.
- Test desktop and mobile layouts.
- Validate forms and error handling.
- Check authentication and data access.
- Fix bugs and improve performance.
- Add environment-variable configuration.
- Prepare deployment for frontend, backend, and database.
- Write setup instructions in the README.

### Deliverables
- Tested application.
- Deployed MVP.
- Updated README and project documentation.

### Done when
- Core user journeys work end to end.
- The app is usable on desktop and mobile.
- No secrets are committed to GitHub.
- Another person can follow the README to understand and run the project.

## Recommended MVP priority

Build these first:
1. Project setup and design system.
2. Navigation and responsive layout.
3. Dashboard with realistic sample data.
4. Workout plan and completion.
5. Meal plan.
6. Food diary and nutrition totals.
7. Basic progress tracking.

Only after these work should you spend time on AI, food-photo recognition, voice logging, or wearable integrations.

## Suggested GitHub workflow

For each phase:
1. Create or update the relevant files.
2. Run the app and test the change.
3. Fix errors before adding more features.
4. Commit with a clear message, for example: `Build responsive dashboard layout`.
5. Push changes to GitHub.
6. Update the README or documentation when setup or behaviour changes.

## Suggested project structure

```text
FITFLOW/
├── docs/
│   ├── PRD.md
│   └── PROJECT_ROADMAP.md
├── frontend/
├── backend/
├── database/
├── tests/
├── assets/
├── README.md
└── .gitignore
```

A possible frontend structure once the app grows:

```text
frontend/
└── src/
    ├── components/
    │   ├── ui/
    │   ├── layout/
    │   └── dashboard/
    ├── pages/
    ├── styles/
    ├── hooks/
    ├── services/
    ├── utils/
    └── App.jsx
```

## Important implementation rules

- Keep components small and reusable.
- Use sample data only as temporary placeholder data; label it clearly.
- Do not put API keys or passwords in frontend code or GitHub.
- Keep planned meals separate from food diary entries.
- Allow users to edit and delete their own records.
- Validate important data on the backend.
- Build the simplest working version before adding complexity.
- Test each phase before moving forward.

## First actions to take

1. Create a normal folder on your computer named `FITFLOW`.
2. Open that folder in VS Code.
3. Inside it, create a folder named `docs`.
4. Save `PRD.md` and `PROJECT_ROADMAP.md` inside `docs`.
5. Open the Markdown files in VS Code to read or edit them. They are documentation files; they are not run like Python or JavaScript.
6. After saving them, check whether Node.js and npm are installed using `node -v` and `npm -v` in the VS Code terminal.
7. Then initialise the React app in the `frontend` folder.

**Remember:** `PRD.md` = what to build. `PROJECT_ROADMAP.md` = the order to build it. Your React, CSS, and backend source files = the code that actually runs.
